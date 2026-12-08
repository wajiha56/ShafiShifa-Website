import { describe, expect, it, vi } from 'vitest';
import {
  META_LIMITS,
  SenderHourlyRateLimiter,
  buildDepartmentPageList,
  buildMainMenuList,
  buildOpenCategoryList,
  handlePatientListReply,
  handlePatientTextMessage,
  type LiveRosterSnapshot,
  type PatientMenuCounterKey,
  type PatientMenuTotalsStore,
  type PatientNavigatorDeps,
  type PatientRecipient,
  type WhatsAppListMessage,
} from '../../server/whatsapp/patientNavigator.ts';
import {
  MANDATORY_24X7_DEPARTMENTS,
  MEDICAL_DEPARTMENTS,
  SHAFI_SHIFA_40_DEPARTMENTS,
  SURGICAL_DEPARTMENTS,
  type RosterLang,
} from '../roster/specialtyLabels.ts';
import { handlePatientNavigatorPayload } from '../../server/whatsapp/patientNavigatorRuntime.ts';
import { isRosterCommand } from '../roster/createGujranwalaWebhook.ts';
import { EMERGENCY_NOTICE } from '../../server/honeycomb/redFlags.ts';

function createTestHarness(overrides?: Partial<PatientNavigatorDeps>) {
  const sentTexts: Array<{ recipient: PatientRecipient; text: string }> = [];
  const sentLists: Array<{ recipient: PatientRecipient; list: WhatsAppListMessage }> = [];
  const totals: Array<{ dayPkt: string; menuRow: PatientMenuCounterKey }> = [];

  const totalsStore: PatientMenuTotalsStore = {
    async increment(dayPkt, menuRow) {
      totals.push({ dayPkt, menuRow });
    },
  };

  const defaultSnapshot: LiveRosterSnapshot = {
    doctors: [
      {
        doctor_id: 'doc_1',
        full_name: 'Dr. Ayesha Tariq',
        credentials: ['MBBS', 'FCPS'],
        primary_specialty: 'cardiology',
        phone_public: '055-3251111',
        last_verified_at: '2026-12-08T05:00:00Z',
      },
      {
        doctor_id: 'doc_2',
        full_name: 'Dr. Bilal Ahmed',
        credentials: ['MBBS', 'FCPS'],
        primary_specialty: 'cardiology',
        phone_public: '055-3252222',
        last_verified_at: '2026-12-08T05:00:00Z',
      },
    ],
    facilities: [
      {
        facility_id: 'fac_1',
        facility_name: 'Civil Hospital Road Clinic',
        facility_type: 'private_clinic',
        city: 'Gujranwala',
        area_or_uc: 'Satellite Town',
        maps_url: 'https://maps.google.com/?q=32.1617,74.1883',
        supports_night_cover: false,
      },
    ],
    shifts: [
      {
        shift_id: 'shift_cardio_1',
        doctor_id: 'doc_1',
        facility_id: 'fac_1',
        specialty: 'cardiology',
        days_of_week: [2], // Tuesday
        start_time_local: '09:00',
        end_time_local: '14:00',
        coverage_mode: 'regular',
      },
      {
        shift_id: 'shift_cardio_2',
        doctor_id: 'doc_2',
        facility_id: 'fac_1',
        specialty: 'cardiology',
        days_of_week: [2], // Tuesday
        start_time_local: '11:00',
        end_time_local: '16:00',
        coverage_mode: 'regular',
      },
    ],
    overrides: [],
    nightCoverStates: [],
  };

  const deps: PatientNavigatorDeps = {
    // Tuesday 2026-12-08 10:00 PKT (+05:00)
    now: () => new Date('2026-12-08T05:00:00.000Z'),
    config: {
      enabled: true,
      humanHelpText: 'Call 055-111-2222 (9 AM to 6 PM PKT)',
      siteBaseUrl: 'https://shafishifa.com',
    },
    sendText: async (recipient, text) => {
      sentTexts.push({ recipient, text });
    },
    sendList: async (recipient, list) => {
      sentLists.push({ recipient, list });
    },
    loadRoster: async () => defaultSnapshot,
    totalsStore,
    rateLimiter: new SenderHourlyRateLimiter({ salt: 'test-salt-123456' }),
    ...overrides,
  };

  return { deps, sentTexts, sentLists, totals };
}

function assertValidMetaList(list: WhatsAppListMessage) {
  expect(list.body.length).toBeGreaterThan(0);
  expect(list.body.length).toBeLessThanOrEqual(META_LIMITS.maxBodyChars);
  expect(list.footer.length).toBeLessThanOrEqual(META_LIMITS.maxFooterChars);
  expect(list.footer.endsWith('Emergency: 1122')).toBe(true);
  expect(list.button.length).toBeGreaterThan(0);
  expect(list.button.length).toBeLessThanOrEqual(META_LIMITS.maxButtonChars);

  let totalRows = 0;
  for (const section of list.sections) {
    expect(section.title.length).toBeGreaterThan(0);
    expect(section.title.length).toBeLessThanOrEqual(META_LIMITS.maxSectionTitleChars);
    for (const row of section.rows) {
      totalRows += 1;
      expect(row.id.length).toBeGreaterThan(0);
      expect(row.id.length).toBeLessThanOrEqual(META_LIMITS.maxRowIdChars);
      expect(row.title.length).toBeGreaterThan(0);
      expect(row.title.length).toBeLessThanOrEqual(META_LIMITS.maxRowTitleChars);
      if (row.description) {
        expect(row.description.length).toBeLessThanOrEqual(META_LIMITS.maxRowDescriptionChars);
      }
    }
  }
  expect(totalRows).toBeGreaterThan(0);
  expect(totalRows).toBeLessThanOrEqual(META_LIMITS.maxTotalRows);
}

describe('WhatsApp Patient Navigator (SS-5)', () => {
  it('sends 1122 emergency notice immediately for a red-flag sentence and no menu', async () => {
    const { deps, sentTexts, sentLists, totals } = createTestHarness();
    const handled = await handlePatientTextMessage(
      { id: 'm1', recipient: { phone: '923001234567' }, body: 'My father has chest pain right now' },
      deps
    );

    expect(handled).toBe(true);
    expect(sentLists).toHaveLength(0);
    expect(sentTexts).toHaveLength(1);
    expect(sentTexts[0].text).toContain(EMERGENCY_NOTICE.en);
    expect(sentTexts[0].text).toContain(EMERGENCY_NOTICE.ur);
    expect(sentTexts[0].text).toContain('Call Rescue 1122 now');
    expect(sentTexts[0].text.endsWith('Emergency: 1122')).toBe(true);
    expect(totals).toEqual([{ dayPkt: '2026-12-08', menuRow: 'emergency' }]);
  });

  it('puts Urdu first when Urdu script is sent', async () => {
    const { deps, sentTexts } = createTestHarness();
    await handlePatientTextMessage(
      { id: 'm2', recipient: { phone: '923001234567' }, body: 'سینے میں درد ہو رہا ہے' },
      deps
    );

    expect(sentTexts).toHaveLength(1);
    const text = sentTexts[0].text;
    expect(text.indexOf(EMERGENCY_NOTICE.ur)).toBeLessThan(text.indexOf(EMERGENCY_NOTICE.en));
  });

  it('leaves desk commands and STOP alone, but "Off and on chest pain" still gets 1122', async () => {
    const { deps, sentTexts, sentLists } = createTestHarness();
    const send = (body: string) => handlePatientTextMessage({ id: body, recipient: { phone: '923001234567' }, body }, deps);
    for (const body of ['band shift_x', 'DELAY shift_x 30 accident on the road', 'STOP', 'START']) {
      expect(await send(body)).toBe(false);
    }
    expect(sentTexts).toHaveLength(0);
    expect(isRosterCommand('Off and on chest pain')).toBe(true);
    expect(await send('Off and on chest pain')).toBe(true);
    expect(sentTexts[0].text).toContain('Call Rescue 1122 now');
    expect(sentLists).toHaveLength(0);
  });

  it('uses the live desk updates: a doctor marked off is not shown; if they cannot be read, nobody is named', async () => {
    const { deps, sentTexts } = createTestHarness();
    const base = await deps.loadRoster(deps.now());
    const off = { override_id: 'o', shift_id: 'shift_cardio_1', doctor_id: 'doc_1', facility_id: 'fac_1', effective_date: '2026-12-08', status: 'off_duty', expires_at: '2026-12-08T09:00:00Z' };
    const getActiveOverrides = vi.fn(async (): Promise<any[]> => [off]);
    const ctx = { rosterServices: { directory: { load: async () => base }, store: { getActiveOverrides, getNightCoverStates: async () => [] } } } as any;
    const { loadRoster: _useTheRealOne, ...rest } = deps;
    const tap = { entry: [{ changes: [{ value: { messages: [{ id: 'x', from: '923001234567', type: 'interactive', interactive: { type: 'list_reply', list_reply: { id: 'dep:cardiology', title: 'Heart' } } }] } }] }] };
    await handlePatientNavigatorPayload(ctx, tap, rest);
    expect(sentTexts[0].text).not.toContain('Ayesha');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    getActiveOverrides.mockRejectedValueOnce(new Error('down'));
    await handlePatientNavigatorPayload(ctx, tap, rest);
    expect(sentTexts[1].text).toContain('live list is not available');
    expect(sentTexts[1].text).not.toContain('Dr.');
  });

  it('sends no reply and writes nothing for unknown text', async () => {
    const { deps, sentTexts, sentLists, totals } = createTestHarness();
    const handled = await handlePatientTextMessage(
      { id: 'm3', recipient: { phone: '923001234567' }, body: 'hello how are you today' },
      deps
    );

    expect(handled).toBe(false);
    expect(sentTexts).toHaveLength(0);
    expect(sentLists).toHaveLength(0);
    expect(totals).toHaveLength(0);
  });

  it('keeps the menu off when WHATSAPP_HUMAN_HELP is empty and hides the row', async () => {
    const { deps, sentTexts, sentLists, totals } = createTestHarness({
      config: { enabled: true, humanHelpText: '   ', siteBaseUrl: 'https://shafishifa.com' },
    });

    const handled = await handlePatientTextMessage(
      { id: 'm4', recipient: { phone: '923001234567' }, body: 'menu' },
      deps
    );
    expect(handled).toBe(false);
    expect(sentTexts).toHaveLength(0);
    expect(sentLists).toHaveLength(0);
    expect(totals).toHaveLength(0);

    const listWithoutHuman = buildMainMenuList('en', false);
    expect(listWithoutHuman.sections[0].rows.some((r) => r.id === 'menu:human_help')).toBe(false);
  });

  it('obeys Meta list limits for main menu, categories, and all 40 departments in EN and UR', () => {
    const langs: RosterLang[] = ['en', 'ur'];
    for (const lang of langs) {
      assertValidMetaList(buildMainMenuList(lang, true));
      assertValidMetaList(buildOpenCategoryList(lang));

      const seenDepartments = new Set<string>();
      for (const [group, expectedCount] of [
        ['medicine', MEDICAL_DEPARTMENTS.length],
        ['surgery', SURGICAL_DEPARTMENTS.length],
        ['24x7', MANDATORY_24X7_DEPARTMENTS.length],
      ] as const) {
        const totalPages = Math.ceil(expectedCount / 9);
        for (let page = 1; page <= totalPages; page += 1) {
          const list = buildDepartmentPageList(group, page, lang);
          assertValidMetaList(list);
          for (const row of list.sections[0].rows) {
            if (row.id.startsWith('dep:')) {
              seenDepartments.add(row.id.slice(4));
            }
          }
        }
      }

      for (const dep of SHAFI_SHIFA_40_DEPARTMENTS) {
        expect(seenDepartments.has(dep)).toBe(true);
      }
    }
  });

  it('keeps Urdu-first language when tapping the 24x7 category row', async () => {
    const { deps, sentLists } = createTestHarness();
    await handlePatientListReply(
      {
        id: 'l_24x7_ur',
        recipient: { phone: '923001234567' },
        listId: 'open:24x7:1',
        title: '24x7 شعبے · 24x7 depts',
      },
      deps
    );

    expect(sentLists).toHaveLength(1);
    expect(sentLists[0].list.button).toBe('شعبہ منتخب کریں');
    expect(sentLists[0].list.footer).toContain('ایمرجنسی: 1122');
  });

  it('never says "sitting now" for a doctor without confirmed_live, and shows it when confirmed', async () => {
    const h1 = createTestHarness();
    await handlePatientListReply(
      { id: 'l1', recipient: { phone: '923001234567' }, listId: 'dep:cardiology', title: 'Heart' },
      h1.deps
    );

    expect(h1.sentTexts).toHaveLength(1);
    expect(h1.sentTexts[0].text).not.toMatch(/sitting now/i);
    expect(h1.sentTexts[0].text).toContain('Usual hours, call to confirm');
    expect(h1.sentTexts[0].text).toContain('https://shafishifa.com/live-gujranwala?specialty=cardiology');
    expect(h1.sentTexts[0].text.endsWith('Emergency: 1122')).toBe(true);
    expect(h1.totals).toEqual([{ dayPkt: '2026-12-08', menuRow: 'open:department' }]);

    const h2 = createTestHarness({
      loadRoster: async () => {
        const base = await h1.deps.loadRoster(h1.deps.now());
        return {
          ...base,
          overrides: [
            {
              override_id: 'ovr_1',
              shift_id: 'shift_cardio_1',
              doctor_id: 'doc_1',
              facility_id: 'fac_1',
              effective_date: '2026-12-08',
              status: 'sitting_now',
              expires_at: '2026-12-08T09:00:00.000Z',
            },
          ],
        };
      },
    });
    await handlePatientListReply(
      { id: 'l2', recipient: { phone: '923001234567' }, listId: 'dep:cardiology', title: 'Heart' },
      h2.deps
    );
    expect(h2.sentTexts[0].text).toContain('Sitting now');
  });

  it('shows arriving-soon doctors and 1122 when nobody is open now', async () => {
    const { deps, sentTexts } = createTestHarness({
      now: () => new Date('2026-12-08T03:30:00.000Z'),
    });

    await handlePatientListReply(
      { id: 'l3', recipient: { phone: '923001234567' }, listId: 'dep:cardiology', title: 'Heart' },
      deps
    );

    expect(sentTexts).toHaveLength(1);
    expect(sentTexts[0].text).toContain('Nobody is open');
    expect(sentTexts[0].text).toContain('Arriving soon');
    expect(sentTexts[0].text).toContain('Dr. Ayesha Tariq');
    expect(sentTexts[0].text).toContain('1122');
  });

  it('answers Medicines with policy text only and no product, price, or order link', async () => {
    const { deps, sentTexts, totals } = createTestHarness();
    await handlePatientListReply(
      { id: 'l4', recipient: { phone: '923001234567' }, listId: 'menu:medicines', title: 'Medicines · ادویات' },
      deps
    );

    expect(sentTexts).toHaveLength(1);
    expect(sentTexts[0].text).toContain('Medicines are not sold on WhatsApp. Ask your pharmacist or doctor.');
    expect(sentTexts[0].text).not.toMatch(/https?:\/\//i);
    expect(sentTexts[0].text).not.toMatch(/rs\.?|pkr|price|order/i);
    expect(totals).toEqual([{ dayPkt: '2026-12-08', menuRow: 'menu:medicines' }]);
  });

  it('enforces 20 replies/hour per sender for menu, while emergency replies have no limit', async () => {
    const { deps, sentLists, sentTexts } = createTestHarness();
    const sender: PatientRecipient = { phone: '923001234567' };

    for (let i = 0; i < 25; i += 1) {
      await handlePatientTextMessage({ id: `m_${i}`, recipient: sender, body: 'menu' }, deps);
    }
    expect(sentLists).toHaveLength(20);

    await handlePatientTextMessage(
      { id: 'm_emg', recipient: sender, body: 'unconscious and not breathing' },
      deps
    );
    expect(sentTexts).toHaveLength(1);
    expect(sentTexts[0].text).toContain('Call Rescue 1122 now');
  });

  it('writes nothing except daily totals', async () => {
    const incrementSpy = vi.fn(async () => {});
    const { deps } = createTestHarness({
      totalsStore: { increment: incrementSpy },
    });

    await handlePatientTextMessage(
      { id: 'm_menu', recipient: { phone: '923001234567' }, body: 'سلام' },
      deps
    );
    expect(incrementSpy).toHaveBeenCalledTimes(1);
    expect(incrementSpy).toHaveBeenCalledWith('2026-12-08', 'menu');
  });
});
