/**
 * Shafi Shifa (شافی شفا) · Connects the WhatsApp patient menu (SS-5) to the one sender, the live roster
 * and the daily totals. Stores nothing else.
 */
import type { ServerContext } from '../serverContext.ts';
import { getKarachiClockParts } from '../../src/roster/evaluateHourlyRoster.ts';
import { sendList, sendText, type CloudApiSendResult } from './cloudApi.ts';
import { getServerSupabase } from './SupabaseOnboardingSessions.ts';
import {
  SenderHourlyRateLimiter,
  extractPatientListReplies,
  extractPatientTextMessages,
  getPatientNavigatorConfig,
  handlePatientListReply,
  handlePatientTextMessage,
  type PatientNavigatorDeps,
} from './patientNavigator.ts';

/** Every message here answers one the person has just sent. */
const AS_REPLY = { messageKind: 'direct_reply' } as const;
const rateLimiter = new SenderHourlyRateLimiter();

function assertSent(res: CloudApiSendResult): void {
  if (res.ok === false) throw new Error(`not sent (${res.reason})`);
}

/** Emergency words, menu words and menu taps. Unknown messages get no reply. Does nothing when switched off. */
export async function handlePatientNavigatorPayload(
  ctx: ServerContext,
  body: unknown,
  overrides: Partial<PatientNavigatorDeps> = {}
): Promise<void> {
  const config = overrides.config ?? getPatientNavigatorConfig();
  if (!config.enabled) return;

  const deps: PatientNavigatorDeps = {
    now: () => new Date(),
    config,
    sendText: async (to, text) => assertSent(await sendText(to, text, AS_REPLY)),
    sendList: async (to, list) =>
      assertSent(await sendList(to, `${list.body}\n\n${list.footer}`, list.button, list.sections, AS_REPLY)),
    loadRoster: async (now) => {
      if (!ctx.rosterServices) throw new Error('roster is not connected');
      const { directory, store } = ctx.rosterServices;
      const [base, overridesNow, nightCoverStates] = await Promise.all([
        directory.load(),
        store.getActiveOverrides(now),
        store.getNightCoverStates(getKarachiClockParts(now).dateStr),
      ]);
      return { ...base, overrides: overridesNow, nightCoverStates };
    },
    totalsStore: {
      async increment(dayPkt, menuRow) {
        const { error } =
          (await getServerSupabase()?.rpc('increment_whatsapp_patient_menu_total', { p_day_pkt: dayPkt, p_menu_row: menuRow })) ?? {};
        if (error) throw new Error(error.message);
      },
    },
    rateLimiter,
    ...overrides,
  };

  // One failed send must not stop an emergency reply to someone else.
  const attempt = (work: Promise<unknown>) =>
    work.catch((err) => console.error('[Shafi Shifa Patient Menu]', err instanceof Error ? err.message : err));
  for (const msg of extractPatientTextMessages(body)) await attempt(handlePatientTextMessage(msg, deps));
  for (const reply of extractPatientListReplies(body)) await attempt(handlePatientListReply(reply, deps));
}
