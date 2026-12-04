import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import React, { Suspense } from 'react';
import { render, screen, fireEvent, cleanup, act, renderHook, waitFor } from '@testing-library/react';
import { resolveClinicalAliases, RED_FLAG_WORDS } from '../data/searchAliases';
import { EmergencyCircuitBreaker, findZone, haversineKm, resolveNearestFallbackDoctors } from '../roster/TriageSafetyGuards';
import { buildFamilyShareMessage, whatsappShareUrl, FamilyTriageShareCard, SITE_URL } from '../roster/FamilyTriageShareCard';
import { kitForSpecialty, buildFollowUpIcs } from '../data/specialtyKitBridge';
import { ContextualCareKitCard, downloadFollowUpIcs } from '../roster/ContextualCareKitCard';
import {
  ASK_AFTER_MS,
  INTENTS_KEY,
  OUTBOX_KEY,
  answerDoorstepIntent,
  flushDoorstepOutbox,
  outboxSize,
  pendingDoorstepPrompt,
  recordDoorstepIntent,
  reporterId,
} from '../lib/doorstepTruth';
import { DoorstepTruthBanner } from '../roster/DoorstepTruthBanner';
import { LazyViewportSection, LAZY_MOUNT_EVENT } from '../components/LazyViewportSection';
import { revealSection } from '../lib/pageView';
import { useClinicalVoiceSearch } from '../hooks/useClinicalVoiceSearch';
import { useNetworkStatus } from '../lib/registerSw';
import { loadDepartmentExtended } from '../data/loadDepartmentExtended';
import { loadNeonStyles } from '../theme/loadNeonStyles';
import { loadHeritageStyles, resetHeritageStylesForTests } from '../eras/heritageStyles';
import type { EvaluatedRosterCard } from '../roster/evaluateHourlyRoster';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** A roster card built field by field: no sample names, fees or numbers beyond what each test needs. */
function card(over: {
  shift?: string;
  area: string;
  specialty?: string;
  state?: EvaluatedRosterCard['roster_state'];
  live?: boolean;
  lat?: number;
  lng?: number;
  doctor?: Partial<EvaluatedRosterCard['doctor']> & Record<string, unknown>;
}): EvaluatedRosterCard {
  return {
    shift_id: over.shift ?? `shift_${over.area}`,
    specialty: over.specialty ?? 'pediatrics',
    roster_state: over.state ?? 'sitting_now',
    confirmed_live: over.live ?? true,
    coverage_mode: 'regular',
    effective_start_minutes: 17 * 60,
    effective_end_minutes: 21 * 60,
    minutes_until_start: 0,
    is_delayed: false,
    delay_minutes: 0,
    doctor: { doctor_id: 'doc_t', full_name: 'Test Doctor', credentials: ['MBBS'], primary_specialty: 'pediatrics', phone_public: '', last_verified_at: '', ...over.doctor },
    facility: {
      facility_id: `fac_${over.area}`,
      facility_name: 'Test Clinic',
      facility_type: 'private_clinic',
      city: 'Gujranwala',
      area_or_uc: over.area,
      maps_url: '',
      supports_night_cover: false,
      ...(over.lat !== undefined ? { lat: over.lat, lng: over.lng } : {}),
    },
  } as unknown as EvaluatedRosterCard;
}

describe('red-flag circuit breaker', () => {
  it('flags words that can mean an emergency now, in English, Urdu and Roman Urdu', () => {
    for (const q of ['chest pain since morning', 'سینے میں درد', 'behosh ho gaya', 'he cannot breathe']) {
      expect(resolveClinicalAliases(q).urgentRedFlag, q).toBe(true);
    }
    for (const q of ['skin rash', 'child fever', '', 'st']) expect(resolveClinicalAliases(q).urgentRedFlag, q).toBe(false);
    expect(RED_FLAG_WORDS).toContain('فالج');
  });

  it('puts Rescue 1122 first, says it is not a diagnosis, and offers 24/7 cover', () => {
    const onCover = vi.fn();
    render(<EmergencyCircuitBreaker active onShowEmergencyCover={onCover} />);
    const box = screen.getByTestId('emergency-circuit-breaker');
    expect(box.getAttribute('role')).toBe('alert');
    expect(screen.getByRole('link', { name: /Call 1122/ }).getAttribute('href')).toBe('tel:1122');
    expect(box.textContent).toContain('This is not a diagnosis.');
    fireEvent.click(screen.getByRole('button', { name: /24\/7 emergency cover/ }));
    expect(onCover).toHaveBeenCalledOnce();
  });

  it('stays hidden when nothing urgent was typed, and speaks Urdu right-to-left', () => {
    const { container } = render(<EmergencyCircuitBreaker active={false} />);
    expect(container.innerHTML).toBe('');
    render(<EmergencyCircuitBreaker active lang="ur" />);
    const box = screen.getByTestId('emergency-circuit-breaker');
    expect(box.getAttribute('dir')).toBe('rtl');
    expect(box.textContent).toContain('یہ تشخیص نہیں ہے۔');
  });
});

describe('nearest-zone backfill', () => {
  const zones = [
    { slug: 'a', nameEn: 'Area A', segment: 'East', lat: 32.0, lng: 74.0 },
    { slug: 'b', nameEn: 'Area B', segment: 'East', lat: 32.3, lng: 74.0 },
    { slug: 'c', nameEn: 'Area C', segment: 'West', lat: 32.05, lng: 74.0 },
  ];

  it('offers confirmed or emergency doctors elsewhere, same segment first, then nearest', () => {
    const cards = [
      card({ area: 'Area C' }), // nearest, but other segment
      card({ area: 'Area B' }), // same segment, further
      card({ area: 'Area B', shift: 'guess', live: false }), // timetable guess: never offered
      card({ area: 'Area A', shift: 'here' }), // the area itself is excluded
    ];
    const out = resolveNearestFallbackDoctors({ cards, area: 'a', zones });
    expect(out.map((o) => [o.card.facility.area_or_uc, o.sameSegment])).toEqual([
      ['Area B', true],
      ['Area C', false],
    ]);
    expect(out[0].distanceKm).toBeCloseTo(33.4, 0);
  });

  it('keeps to the specialty asked for, except emergency cover', () => {
    const cards = [card({ area: 'Area B', specialty: 'cardiology' }), card({ area: 'Area C', specialty: 'emergency_night', shift: 'er' })];
    const out = resolveNearestFallbackDoctors({ cards, area: 'Area A', specialty: 'pediatrics', zones });
    expect(out.map((o) => o.card.shift_id)).toEqual(['er']);
  });

  it('uses a clinic map pin when there is one, and skips places it cannot locate', () => {
    const cards = [card({ area: 'Unknown Mohalla', lat: 32.01, lng: 74.0 }), card({ area: 'Nowhere', shift: 'lost' })];
    const out = resolveNearestFallbackDoctors({ cards, area: 'Area A', zones });
    expect(out.map((o) => o.card.facility.area_or_uc)).toEqual(['Unknown Mohalla']);
    expect(resolveNearestFallbackDoctors({ cards, area: 'not a zone', zones })).toEqual([]);
    expect(findZone(' AREA b ', zones)?.slug).toBe('b');
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.19, 1);
  });
});

describe('WhatsApp family share', () => {
  it('says who, where, when and the honest status, in English and Urdu', () => {
    const msg = buildFamilyShareMessage(
      card({ area: 'Model Town', live: false, doctor: { phone_public: '055-1234567', credentials: ['MBBS', 'FCPS'] } })
    );
    const lines = msg.split('\n');
    expect(lines[0]).toBe('Shafi Shifa · شافی شفا');
    expect(lines[1]).toBe('Test Doctor (MBBS, FCPS)');
    expect(msg).toContain('Usual Hours — Call to Confirm · معمول کے اوقات — تصدیق کر لیں');
    expect(msg).toContain('Timing / اوقات: 5:00 PM – 9:00 PM PKT');
    expect(msg).toContain('Reception / ریسیپشن: 055-1234567');
    expect(msg).toContain(`${SITE_URL}/live-gujranwala?specialty=pediatrics`);
    expect(lines.at(-1)).toBe('Emergency / ایمرجنسی: 1122');
    expect(msg).not.toMatch(/Fee|فیس/);
    expect(msg).not.toMatch(/shafishifa\.pk/);
  });

  it('adds the fee only when the clinic gave one', () => {
    expect(buildFamilyShareMessage(card({ area: 'X', doctor: { fee_pkr: 1500 } }))).toContain('Fee / فیس: Rs. 1,500');
  });

  it('builds a wa.me link and renders the share buttons', () => {
    expect(whatsappShareUrl('a b&c')).toBe('https://wa.me/?text=a%20b%26c');
    render(<FamilyTriageShareCard card={card({ area: 'X' })} />);
    const link = screen.getByRole('link', { name: /Send to family on WhatsApp/ });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\?text=Shafi%20Shifa/);
    expect(link.getAttribute('rel')).toContain('noopener');
  });
});

describe('specialty to home kit', () => {
  it('matches departments to a kit, and suggests nothing where none fits', () => {
    expect(kitForSpecialty('pediatrics')?.kitId).toBe('mother-baby');
    expect(kitForSpecialty('Cardiology')?.kitId).toBe('heart-bp-care');
    expect(kitForSpecialty('general_medicine')?.kitId).toBe('med-dengue-kit');
    expect(kitForSpecialty('dermatology')).toBeNull();
  });

  it('writes a 7-day follow-up reminder at 10 AM Pakistan time', () => {
    const ics = buildFollowUpIcs({ doctorName: 'Dr. Test, Jr.', facilityName: 'Clinic; East', now: new Date('2026-12-03T08:00:00Z') });
    expect(ics).toContain('DTSTART:20261210T050000Z');
    expect(ics).toContain('DTEND:20261210T053000Z');
    expect(ics).toContain('SUMMARY:Follow-up: Dr. Test\\, Jr.');
    expect(ics).toContain('LOCATION:Clinic\\; East');
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });

  it('shows the kit card and saves the reminder file', () => {
    const create = vi.fn(() => 'blob:x');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<ContextualCareKitCard specialty="pediatrics" doctorName="Test Doctor" />);
    expect(screen.getByTestId('care-kit-card').querySelector('img')?.getAttribute('src')).toBe('/products/kit-mother-baby.webp');
    downloadFollowUpIcs('Test Doctor');
    expect(create).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    click.mockRestore();
  });
});

describe('doorstep truth, 25-minute gate', () => {
  beforeEach(() => {
    localStorage.removeItem(INTENTS_KEY);
    localStorage.removeItem(OUTBOX_KEY);
  });
  const tap = { shiftId: 's1', doctorId: 'd1', doctorName: 'Test Doctor', facilityId: 'f1', action: 'call' as const };

  it('asks only after 25 minutes, once per sitting', () => {
    const t0 = Date.parse('2026-12-03T10:00:00Z');
    recordDoorstepIntent(tap, { now: t0 });
    const second = recordDoorstepIntent({ ...tap, action: 'directions' }, { now: t0 + 60_000 });
    expect(pendingDoorstepPrompt({ now: t0 + 60_000 + ASK_AFTER_MS - 1 })).toBeNull();
    expect(pendingDoorstepPrompt({ now: t0 + 60_000 + ASK_AFTER_MS })?.intentId).toBe(second.intentId);
    expect(JSON.parse(localStorage.getItem(INTENTS_KEY)!)).toHaveLength(1);
  });

  it('queues answers, never a dismissal, and keeps no patient details', () => {
    const t0 = Date.parse('2026-12-03T10:00:00Z');
    const i = recordDoorstepIntent(tap, { now: t0 });
    const r = answerDoorstepIntent(i.intentId, 'closed_mismatch', { now: t0 + ASK_AFTER_MS });
    expect(r).toMatchObject({ outcome: 'closed_mismatch', reporterId: reporterId(), tappedAt: '2026-12-03T10:00:00.000Z' });
    expect(Object.keys(r!).sort()).toEqual(['answeredAt', 'doctorId', 'facilityId', 'intentId', 'outcome', 'reporterId', 'shiftId', 'tappedAt']);
    expect(answerDoorstepIntent(i.intentId, 'open_confirmed')).toBeNull(); // answered once only
    const j = recordDoorstepIntent({ ...tap, shiftId: 's2' }, { now: t0 });
    expect(answerDoorstepIntent(j.intentId, 'dismissed', { now: t0 + ASK_AFTER_MS })).toBeNull();
    expect(outboxSize()).toBe(1);
  });

  it('sends the outbox: drops what the server took or refused for good, keeps the rest', async () => {
    const t0 = Date.now() - ASK_AFTER_MS;
    for (const s of ['a', 'b', 'c', 'd']) {
      const i = recordDoorstepIntent({ ...tap, shiftId: s }, { now: t0 });
      answerDoorstepIntent(i.intentId, 'open_confirmed');
    }
    const statuses = [201, 409, 400, 503];
    let n = 0;
    const fetchImpl = vi.fn(async (_url: string, _init?: RequestInit) => new Response('{}', { status: statuses[n++] }));
    expect(await flushDoorstepOutbox({ fetchImpl: fetchImpl as unknown as typeof fetch })).toBe(3);
    expect(fetchImpl.mock.calls[0][0]).toBe('/api/roster/doorstep-truth');
    expect(outboxSize()).toBe(1);
    expect(await flushDoorstepOutbox({ fetchImpl: (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch })).toBe(0);
    expect(outboxSize()).toBe(1);
  });

  it('shows the question, takes the answer and says thank you', () => {
    globalThis.fetch = vi.fn(async () => new Response('{}', { status: 201 })) as never;
    const i = recordDoorstepIntent(tap, { now: Date.now() - ASK_AFTER_MS - 1000 });
    render(<DoorstepTruthBanner />);
    expect(screen.getByRole('dialog', { name: 'Was the doctor available?' }).textContent).toContain('Was Test Doctor available?');
    fireEvent.click(screen.getByRole('button', { name: 'No, not there' }));
    expect(screen.getByRole('status').textContent).toMatch(/Thank you/);
    expect(JSON.parse(localStorage.getItem(INTENTS_KEY)!)[0]).toMatchObject({ intentId: i.intentId, answered: 'closed_mismatch' });
  });
});

describe('lazy sections', () => {
  it('mounts at once where IntersectionObserver is missing', () => {
    render(
      <LazyViewportSection anchorId="x">
        <p>content</p>
      </LazyViewportSection>
    );
    expect(screen.getByText('content')).toBeTruthy();
  });

  it('holds a same-size skeleton with the anchor, then mounts near the screen or when a link asks', () => {
    const observers: { cb: (e: { isIntersecting: boolean }[]) => void }[] = [];
    class IO {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        observers.push({ cb });
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', IO);
    try {
      const { container } = render(
        <>
          <LazyViewportSection anchorId="one" minHeight={300}>
            <p>first</p>
          </LazyViewportSection>
          <LazyViewportSection anchorId="two">
            <p>second</p>
          </LazyViewportSection>
        </>
      );
      const skel = container.querySelector('#one') as HTMLElement;
      expect(skel.dataset.testid).toBe('lazy-skeleton');
      expect(skel.style.minHeight).toBe('300px');
      act(() => observers[0].cb([{ isIntersecting: true }]));
      expect(screen.getByText('first')).toBeTruthy();
      expect(screen.queryByText('second')).toBeNull();
      act(() => void window.dispatchEvent(new CustomEvent(LAZY_MOUNT_EVENT, { detail: 'two' })));
      expect(screen.getByText('second')).toBeTruthy();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('asks a waiting section to mount before scrolling to it', () => {
    const seen: string[] = [];
    const on = (e: Event) => seen.push((e as CustomEvent<string>).detail);
    window.addEventListener(LAZY_MOUNT_EVENT, on);
    revealSection('departments', false);
    window.removeEventListener(LAZY_MOUNT_EVENT, on);
    expect(seen).toEqual(['departments']);
  });

  it('shares one download per lazy module', async () => {
    expect(loadDepartmentExtended()).toBe(loadDepartmentExtended());
    expect(Object.keys(await loadDepartmentExtended()).length).toBeGreaterThan(0);
    expect(loadNeonStyles()).toBe(loadNeonStyles());
    resetHeritageStylesForTests();
    const heritage = loadHeritageStyles();
    expect(loadHeritageStyles()).toBe(heritage);
    expect(await heritage).toHaveProperty('HeritageSections');
  });

  it('renders a lazy child after its chunk arrives', async () => {
    const Lazy = React.lazy(async () => ({ default: () => <p>loaded</p> }));
    render(
      <LazyViewportSection>
        <Suspense>
          <Lazy />
        </Suspense>
      </LazyViewportSection>
    );
    expect(await screen.findByText('loaded')).toBeTruthy();
  });
});

describe('voice search and network status', () => {
  it('turns speech into the same search as typing, in Urdu (ur-PK)', () => {
    const made: { lang: string; start: () => void; onresult: ((e: unknown) => void) | null }[] = [];
    class FakeRec {
      lang = '';
      interimResults = true;
      maxAlternatives = 5;
      onresult: ((e: unknown) => void) | null = null;
      onerror = null;
      onend: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn();
      constructor() {
        made.push(this);
      }
    }
    vi.stubGlobal('webkitSpeechRecognition', FakeRec);
    try {
      const onTranscript = vi.fn();
      const { result } = renderHook(() => useClinicalVoiceSearch({ lang: 'ur', onTranscript }));
      expect(result.current.supported).toBe(true);
      act(() => result.current.start());
      expect(made[0].lang).toBe('ur-PK');
      expect(result.current.listening).toBe(true);
      act(() => made[0].onresult!({ results: [[{ transcript: ' سینے میں درد ' }]] }));
      expect(onTranscript).toHaveBeenCalledWith('سینے میں درد', expect.objectContaining({ urgentRedFlag: true }));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports no support where the browser has no recogniser', () => {
    const { result } = renderHook(() => useClinicalVoiceSearch({ lang: 'en', onTranscript: () => {} }));
    expect(result.current.supported).toBe(false);
  });

  it('follows the online and offline events', async () => {
    const { result } = renderHook(() => useNetworkStatus());
    act(() => void window.dispatchEvent(new Event('offline')));
    await waitFor(() => expect(result.current.isOffline).toBe(true));
    act(() => void window.dispatchEvent(new Event('online')));
    expect(result.current.isOffline).toBe(false);
  });
});
