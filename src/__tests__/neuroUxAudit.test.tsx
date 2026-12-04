import { describe, it, expect, afterEach, vi } from 'vitest';
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ClinicalStatusBadge, STATUS_LABEL, STATUS_STYLE, statusKindForCard } from '../roster/ClinicalStatusBadge';
import { ClinicalZone } from '../theme/ClinicalZone';
import { readSavedTheme, THEME_KEY, THEME_ALIAS, applyTheme } from '../theme/useTheme';
import { LiveGujranwalaView } from '../roster/LiveGujranwalaPage';
import { DoctorDetailSheet } from '../roster/DoctorDetailSheet';
import { visitPills, PreVisitPredictabilityBadges } from '../roster/PreVisitPredictabilityBadges';
import { pickVisitFacts } from '../shared/doctorFields';
import { formatMinutesTo12h } from '../roster/formatTime';
import { isRosterRoute, ROSTER_PATHS } from '../roster/rosterPaths';
import { shouldShowPressPlate, PRESS_PLATE_KEY } from '../eras/pressPlateSeen';
import {
  CACHED_AT_HEADER,
  OFFLINE_FALLBACK_HEADER,
  CRITICAL_PRECACHE,
  isRosterRead,
  isStaticClinicalAsset,
  markOfflineFallback,
  stampForCache,
} from '../pwa/offlineRoster';
import { getRosterCacheInfo, makeCacheAwareFetch } from '../lib/supabase';
import { registerShafiServiceWorker } from '../lib/registerSw';
import { getSpeechRecognition } from '../hooks/useClinicalVoiceSearch';
// Plain .mjs helper shared with the CI bundle check (scripts/check-bundle.mjs).
import { budgetFailures, findDevanagari, firstLoadAssets, forbiddenFirstLoad } from '../../scripts/bundleChecks.mjs';
import { evaluateHourlyRoster } from '../roster/evaluateHourlyRoster';
import {
  SAMPLE_PRODUCTION_DOCTORS as DOCTORS,
  SAMPLE_PRODUCTION_FACILITIES as FACILITIES,
  SAMPLE_PRODUCTION_OVERRIDES as OVERRIDES,
  SAMPLE_PRODUCTION_SHIFTS as SHIFTS,
} from '../roster/gujranwalaSampleRosterData';

afterEach(cleanup);

const NOW = new Date('2026-12-02T16:15:00+05:00');
const ROSTER = { now: NOW, doctors: DOCTORS, facilities: FACILITIES, shifts: SHIFTS, overrides: OVERRIDES, nightCoverStates: [] };
const DEVANAGARI = /[\u0900-\u097F]/;
/** Urdu UI text may carry digits, punctuation and the PMDC acronym, but no other Latin words (no Roman Urdu). */
const isNastaliqOnly = (s: string) => !DEVANAGARI.test(s) && !/[A-Za-z]/.test(s.replace(/PMDC|PKT|OPD/g, ''));

describe('fallback copy honesty', () => {
  it('never calls a timetable guess "live": only a desk confirmation today is', () => {
    expect(STATUS_LABEL.fallback.en).toBe('Usual Hours — Call to Confirm');
    expect(statusKindForCard({ roster_state: 'sitting_now', confirmed_live: false })).toBe('fallback');
    expect(statusKindForCard({ roster_state: 'arriving_soon', confirmed_live: true })).toBe('fallback');
    expect(statusKindForCard({ roster_state: 'sitting_now', confirmed_live: true })).toBe('live');
    expect(statusKindForCard({ roster_state: 'sitting_now', confirmed_live: true, coverage_mode: 'on_call_fallback' })).toBe('fallback');
    expect(statusKindForCard({ roster_state: 'night_early_am_cover', confirmed_live: false })).toBe('emergency');
  });

  it('draws the fallback badge dashed, with its own glyph, so colour is never the only cue', () => {
    const { container } = render(<ClinicalStatusBadge kind="fallback" />);
    const el = container.querySelector('.ss-status') as HTMLElement;
    expect(el.dataset.kind).toBe('fallback');
    expect(el.style.border).toContain('dashed');
    expect(el.textContent).toContain(STATUS_STYLE.fallback.glyph);
    expect(el.textContent).toContain('Usual Hours — Call to Confirm');
    const glyphs = Object.values(STATUS_STYLE).map((s) => s.glyph);
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });

  it('shows the time of the confirmation behind a live badge, in Pakistan time', () => {
    const { container } = render(<ClinicalStatusBadge kind="live" updatedAt="2026-12-02T10:42:00Z" />);
    const time = container.querySelector('time')!;
    expect(time.getAttribute('datetime')).toBe('2026-12-02T10:42:00Z');
    expect(time.textContent).toMatch(/updated 3:42\s?PM/i);
    const ur = render(<ClinicalStatusBadge kind="live" lang="ur" updatedAt="2026-12-02T10:42:00Z" />).container;
    expect(ur.querySelector('time')!.textContent).toContain('اپڈیٹ');
    // a bad time is left out rather than shown as "Invalid Date"
    const bad = render(<ClinicalStatusBadge kind="live" updatedAt="soon" />).container;
    expect(bad.querySelector('time')).toBeNull();
  });

  it('never prints "Live Now" or "Open now" on the roster page', () => {
    for (const lang of ['en', 'ur'] as const) {
      const html = renderToStaticMarkup(<LiveGujranwalaView {...ROSTER} initialLang={lang} />);
      expect(html).not.toMatch(/Live Now|Open now/i);
    }
    const html = renderToStaticMarkup(<LiveGujranwalaView {...ROSTER} />);
    expect(html).toContain('data-kind="fallback"');
    expect(html).toMatch(/border:1\.5px dashed/);
  });
});

describe('Urdu script purity', () => {
  it('writes every Urdu status and visit pill in Nastaliq script', () => {
    for (const { ur } of Object.values(STATUS_LABEL)) expect(isNastaliqOnly(ur), ur).toBe(true);
    const all = { feePkr: 1500, isFemaleDoctor: true, groundFloorAccessible: true, queueMode: 'token' as const, avgWaitMinutes: 30 };
    for (const pill of visitPills(all, 'ur')) expect(isNastaliqOnly(pill), pill).toBe(true);
  });

  it('has no Devanagari anywhere in the source', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(tsx?|css|json|html)$/.test(name) && DEVANAGARI.test(readFileSync(p, 'utf8'))) offenders.push(p);
      }
    };
    walk(join(process.cwd(), 'src'));
    walk(join(process.cwd(), 'server'));
    expect(offenders).toEqual([]);
  });

  it('marks the Urdu page right-to-left', () => {
    expect(renderToStaticMarkup(<LiveGujranwalaView {...ROSTER} initialLang="ur" />)).toMatch(/dir="rtl"/);
  });
});

describe('ClinicalZone containment', () => {
  it('marks its box so the clinical rules apply, with the tag asked for', () => {
    const { container } = render(
      <ClinicalZone as="section" aria-label="Find a doctor">
        <p>x</p>
      </ClinicalZone>
    );
    const zone = container.firstElementChild as HTMLElement;
    expect(zone.tagName).toBe('SECTION');
    expect(zone.dataset.clinicalZone).toBe('true');
    expect(zone.getAttribute('aria-label')).toBe('Find a doctor');
  });

  it('turns off glow and opens up Urdu line height inside the zone (tokens.css)', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    expect(css).toMatch(/\[data-clinical-zone='true'\] \* \{ text-shadow: none; \}/);
    expect(css).toMatch(/\[data-clinical-zone='true'\] :is\(\[lang='ur'\][^{]*\{[^}]*line-height:\s*2\.25/);
  });

  it('wraps the roster page and the doctor sheet', () => {
    const html = renderToStaticMarkup(<LiveGujranwalaView {...ROSTER} />);
    expect(html).toMatch(/^<div class="ssl-root" data-clinical-zone="true"/);
    const card = Object.values(evaluateHourlyRoster(ROSTER)).flat()[0];
    expect(card).toBeTruthy();
    const { container } = render(<DoctorDetailSheet card={card} onClose={() => {}} />);
    expect(container.querySelector('[data-clinical-zone="true"]')).toBeTruthy();
  });
});

describe('visit facts: only what the clinic gave', () => {
  it('reads snake_case or camelCase and drops unclear values', () => {
    expect(pickVisitFacts({ fee_pkr: 1500, is_female_doctor: false, queue_mode: 'token' })).toEqual({ feePkr: 1500, isFemaleDoctor: false, queueMode: 'token' });
    expect(pickVisitFacts({ feePkr: '800', avgWaitMinutes: 25 })).toEqual({ feePkr: 800, avgWaitMinutes: 25 });
    expect(pickVisitFacts({ fee_pkr: 0, queue_mode: 'lottery', is_female_doctor: 'yes' })).toEqual({});
    expect(pickVisitFacts({ pmdc_verified: true })).toEqual({});
    expect(pickVisitFacts({ pmdc_verified: true, pmdc_number: ' 1234-P ' })).toEqual({ pmdcNumber: '1234-P', pmdcVerified: true });
    expect(pickVisitFacts(null)).toEqual({});
  });

  it('shows no pills, and renders nothing, when nothing is known', () => {
    expect(visitPills({}, 'en')).toEqual([]);
    const { container } = render(<PreVisitPredictabilityBadges doctor={{}} facility={{}} lang="en" />);
    expect(container.textContent).toBe('');
  });

  it('lists the known facts in a fixed order', () => {
    expect(visitPills({ avgWaitMinutes: 20, feePkr: 2000, femaleStaffAvailable: true, queueMode: 'walk_in' }, 'en')).toEqual([
      'Fee: Rs. 2,000',
      'Female staff available',
      'Walk-in OPD',
      'Usual wait about 20 min',
    ]);
  });
});

describe('small helpers', () => {
  it('formats minutes as a 12-hour clock, across midnight', () => {
    expect(formatMinutesTo12h(0)).toBe('12:00 AM');
    expect(formatMinutesTo12h(13 * 60 + 5)).toBe('1:05 PM');
    expect(formatMinutesTo12h(1440 + 30)).toBe('12:30 AM');
    expect(formatMinutesTo12h(-30)).toBe('11:30 PM');
  });

  it('knows the roster routes, with or without a trailing slash or query', () => {
    expect(ROSTER_PATHS).toContain('/live-gujranwala');
    expect(isRosterRoute('/live-gujranwala/?specialty=cardiology')).toBe(true);
    expect(isRosterRoute('/tv#now')).toBe(true);
    expect(isRosterRoute('/')).toBe(false);
  });

  it('reads both theme names and the old key', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    expect(readSavedTheme()).toBe('neon');
    localStorage.setItem(THEME_KEY, 'broadsheet');
    expect(readSavedTheme()).toBe('gazette');
    localStorage.removeItem(THEME_KEY);
    localStorage.setItem('ss_theme', 'neon');
    expect(readSavedTheme()).toBe('neon');
    localStorage.removeItem('ss_theme');
    expect(readSavedTheme()).toBeNull();
    applyTheme('gazette');
    expect(document.documentElement.dataset.themeAlias).toBe(THEME_ALIAS.gazette);
  });

  it('plays the press plate once per session, never with reduced motion', () => {
    sessionStorage.removeItem(PRESS_PLATE_KEY);
    window.matchMedia = vi.fn(() => ({ matches: false })) as never;
    expect(shouldShowPressPlate()).toBe(true);
    sessionStorage.setItem(PRESS_PLATE_KEY, '1');
    expect(shouldShowPressPlate()).toBe(false);
    sessionStorage.removeItem(PRESS_PLATE_KEY);
    window.matchMedia = vi.fn(() => ({ matches: true })) as never;
    expect(shouldShowPressPlate()).toBe(false);
  });

  it('finds the speech recogniser, or none', () => {
    class Fake {}
    expect(getSpeechRecognition({ webkitSpeechRecognition: Fake })).toBe(Fake);
    expect(getSpeechRecognition({})).toBeNull();
    expect(getSpeechRecognition(undefined)).toBeNull();
  });

  it('registers the service worker only in production', () => {
    expect(registerShafiServiceWorker({ isProd: false })).toBe(false);
  });
});

describe('offline roster copy', () => {
  it('keeps a copy only of public roster reads', () => {
    const u = (p: string) => new URL(p, 'https://x.supabase.co');
    expect(isRosterRead(u('/rest/v1/roster_overrides'), 'GET')).toBe(true);
    expect(isRosterRead(u('/rest/v1/roster_authorized_senders'), 'GET')).toBe(false);
    expect(isRosterRead(u('/rest/v1/roster_overrides'), 'POST')).toBe(false);
    expect(isRosterRead(u('/api/roster/live'), 'get')).toBe(true);
    expect(isRosterRead(u('/api/patients/register'), 'GET')).toBe(false);
    expect(isStaticClinicalAsset(u('/fonts/a.woff2'))).toBe(true);
    expect(isStaticClinicalAsset(u('/assets/index.js'))).toBe(false);
    expect(CRITICAL_PRECACHE).toContain('/fonts/noto-nastaliq-urdu-arabic-400-normal.woff2');
  });

  it('stamps the saved time and tells the page when it is reading the saved copy', async () => {
    const stamped = await stampForCache(new Response('[]', { status: 200 }), new Date('2026-12-03T05:00:00Z'));
    expect(stamped.headers.get(CACHED_AT_HEADER)).toBe('2026-12-03T05:00:00.000Z');
    const offline = await markOfflineFallback(stamped);
    expect(offline.headers.get(OFFLINE_FALLBACK_HEADER)).toBe('1');
    expect(await offline.text()).toBe('[]');

    const offlineHeaders = new Headers(offline.headers);
    const cacheAware = makeCacheAwareFetch(async () => new Response('[]', { headers: offlineHeaders }));
    await cacheAware('https://x.supabase.co/rest/v1/roster_shifts');
    expect(getRosterCacheInfo()).toEqual({ offline: true, cachedAt: new Date('2026-12-03T05:00:00Z') });
    await makeCacheAwareFetch(async () => new Response('[]'))('https://x');
    expect(getRosterCacheInfo()).toEqual({ offline: false, cachedAt: null });
  });
});

describe('CI bundle guard helpers', () => {
  const html = `<script type="module" crossorigin src="/assets/index-a.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/vendor-react-core-b.js">
    <link rel="modulepreload" crossorigin href="/assets/heritage-gazette-c.js">
    <link rel="stylesheet" crossorigin href="/assets/index-d.css">`;

  it('reads the first-load files and flags lazy chunks that leaked in', () => {
    const a = firstLoadAssets(html);
    expect(a).toEqual({ entry: ['/assets/index-a.js'], preloads: ['/assets/vendor-react-core-b.js', '/assets/heritage-gazette-c.js'], css: ['/assets/index-d.css'] });
    expect(forbiddenFirstLoad([...a.entry, ...a.preloads, '/assets/eras-x.css', '/assets/firebase-lazy-y.js'])).toEqual([
      '/assets/heritage-gazette-c.js',
      '/assets/eras-x.css',
      '/assets/firebase-lazy-y.js',
    ]);
  });

  it('finds Devanagari, and passes Nastaliq', () => {
    expect(findDevanagari('شافی شفا\nok')).toEqual([]);
    expect(findDevanagari('a\n\u0928\u092e')).toEqual([{ line: 2, char: '\u0928' }]);
  });

  it('fails each budget on its own', () => {
    const budgets = { entryJs: 75, entryCss: 14, totalJs: 130, totalCss: 30 };
    expect(budgetFailures({ entryJs: 44, entryCss: 13.8, totalJs: 112, totalCss: 13.8 }, budgets)).toEqual([]);
    expect(budgetFailures({ entryJs: 80, entryCss: 15, totalJs: 140, totalCss: 31 }, budgets)).toHaveLength(4);
  });
});
