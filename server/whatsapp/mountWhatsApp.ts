import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import {
  verifyMetaSignature,
  processWhatsAppIncomingMessage,
} from '../whatsappOnboardingBot.ts';
import { tryHandleRosterPayload } from '../roster/rosterWebhook.ts';
import type { ServerContext } from '../serverContext.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import {
  extractHiddenNumberTexts,
  extractSharedContacts,
  extractTemplateButtonReplies,
  extractTextMessages,
} from '../../src/roster/whatsappRosterRoute.ts';
import {
  isRosterCommand,
  normalizePakistanPhone,
} from '../../src/roster/createGujranwalaWebhook.ts';
import {
  buildBareJoinReply,
  handleOnboardingText,
  HIDDEN_NUMBER_CONTACT_REQUEST_BODY,
  HIDDEN_NUMBER_ROSTER_REPLY,
  NUMBER_SHARED_DESK_NOTE,
  parseOnboardingKeyword,
  startAndReplyText,
  stopAndReplyText,
} from './providerOnboarding.ts';
import { MIN_ONBOARDING_SECRET_LENGTH } from './joinToken.ts';
import {
  getServerSupabase,
  SupabaseOnboardingSessions,
} from './SupabaseOnboardingSessions.ts';
import { sendContactRequest, sendText, type Recipient } from './cloudApi.ts';
import {
  createInMemorySeenStore,
  createSupabaseSeenStore,
  filterUnseenWebhookPayload,
  type SeenMessageStore,
} from './seenMessages.ts';

import { handlePatientNavigatorPayload } from './patientNavigatorRuntime.ts';
import type { PatientNavigatorDeps } from './patientNavigator.ts';
import { getDefaultOptOutStore } from './optOuts.ts';
import { handleCheckinButtonTap, type CheckinButtonDeps } from './checkinButton.ts';
import { getCountryPack, isFeatureOn } from '../../src/shared/country/index.ts';
import { isNodeInPilot } from '../../src/data/honeycombNodes.ts';

const PK_PHONE_RE = /^92[0-9]{10}$/;

/** Base of the one-time join link. The /join page lives on this website (shafishifa.com), not the app repo. */
export function joinBaseUrl(): string {
  const base =
    (process.env.APP_URL || '').trim().replace(/\/+$/, '') ||
    'https://shafishifa.com';
  return `${base}/join`;
}

export interface WhatsAppWebhookDeps {
  seenStore?: SeenMessageStore;
  sendTextFn?: (recipient: Recipient, body: string) => Promise<unknown>;
  sendContactRequestFn?: (recipient: Recipient, body: string) => Promise<unknown>;
  now?: () => Date;
  patientMenu?: Partial<PatientNavigatorDeps>;
  checkinStore?: Pick<CheckinButtonDeps, 'getClinic' | 'markEmerald'>;
}

/** Everything this webhook sends answers a message the person has just sent. */
const AS_REPLY = { messageKind: 'direct_reply' } as const;

/** Sign-up works only with a valid link secret and Supabase; without them do not ask anyone for a number. */
function isOnboardingOn(): boolean {
  if (!isFeatureOn(getCountryPack(process.env.COUNTRY_PACK), 'providerOnboarding')) return false;
  return (process.env.ONBOARDING_LINK_SECRET || '').length >= MIN_ONBOARDING_SECRET_LENGTH && !!getServerSupabase();
}

/**
 * People whose number WhatsApp hides (only a BSUID arrives), and the numbers they then share with the button.
 * A roster command is never run from a BSUID. Each message is handled on its own, so one failed send
 * does not stop the others. Stores nothing.
 */
async function handleHiddenNumberAndContacts(
  ctx: ServerContext,
  body: unknown,
  deps: WhatsAppWebhookDeps
): Promise<void> {
  const sendTo = deps.sendTextFn ?? ((r: Recipient, text: string) => sendText(r, text, AS_REPLY));
  const requestContact = deps.sendContactRequestFn ?? ((r: Recipient, text: string) => sendContactRequest(r, text, AS_REPLY));
  const attempt = async (what: string, send: () => Promise<unknown>) => {
    try {
      const res = (await send()) as { ok?: boolean; reason?: string } | undefined;
      if (res?.ok === false) console.error(`[WhatsApp hidden number] ${what} not sent: ${res.reason}`);
    } catch (err: any) {
      console.error(`[WhatsApp hidden number] ${what} failed:`, err?.message || err);
    }
  };

  for (const m of extractHiddenNumberTexts(body)) {
    const to = { bsuid: m.bsuid };
    if (isRosterCommand(m.body)) {
      if (ctx.rosterServices) await attempt('roster number request', () => requestContact(to, HIDDEN_NUMBER_ROSTER_REPLY));
      continue;
    }
    const intent = parseOnboardingKeyword(m.body);
    if (intent?.kind === 'stop') {
      await attempt('stop reply', async () => sendTo(to, await stopAndReplyText(getDefaultOptOutStore(), [to])));
    } else if (intent) {
      await attempt('start or join reply', async () => {
        const startReply = await startAndReplyText(getDefaultOptOutStore(), [to]);
        return intent.kind === 'join' && isOnboardingOn()
          ? requestContact(to, HIDDEN_NUMBER_CONTACT_REQUEST_BODY)
          : sendTo(to, startReply);
      });
    }
  }

  for (const c of extractSharedContacts(body)) {
    const phone = normalizePakistanPhone(c.phone);
    const text = [isOnboardingOn() && buildBareJoinReply(), ctx.rosterServices && NUMBER_SHARED_DESK_NOTE]
      .filter(Boolean)
      .join('\n\n');
    if (!PK_PHONE_RE.test(phone) || !text) continue;
    await attempt('number shared reply', () =>
      ctx.rosterServices ? ctx.rosterServices.reply(phone, text) : sendTo({ phone }, text)
    );
  }
}

function supabaseCheckinStore(): Pick<CheckinButtonDeps, 'getClinic' | 'markEmerald'> | null {
  const sb = getServerSupabase();
  if (!sb) return null;
  return {
    async getClinic(id) {
      const { data } = await sb
        .from('top6_directory')
        .select('id, name, node_id, contact_whatsapp')
        .eq('id', id)
        .eq('is_verified', true)
        .maybeSingle();
      return data && isNodeInPilot(Number(data.node_id)) ? data : null;
    },
    async markEmerald(id, confirmedAtIso) {
      const { data, error } = await sb
        .from('top6_directory')
        .update({ live_status_color: 'Emerald', last_confirmed_at: confirmedAtIso })
        .eq('id', id)
        .select('id');
      if (error || !data?.length) throw new Error(error?.message || 'no row updated');
    },
  };
}

/** Taps on the 8:30 AM check-in template button. */
async function handleCheckinTaps(ctx: ServerContext, body: unknown, deps: WhatsAppWebhookDeps): Promise<void> {
  const taps = extractTemplateButtonReplies(body);
  const store = taps.length > 0 ? deps.checkinStore ?? supabaseCheckinStore() : null;
  if (!store) return;
  for (const tap of taps) {
    try {
      await handleCheckinButtonTap(tap, { ...store, now: deps.now ?? (() => new Date()), reply: replyToPhone(ctx, deps) });
    } catch (err: any) {
      console.error('[WhatsApp check-in] tap failed:', err?.message || err);
    }
  }
}

function replyToPhone(ctx: ServerContext, deps: WhatsAppWebhookDeps) {
  return async (to: string, text: string): Promise<void> => {
    if (ctx.rosterServices) await ctx.rosterServices.reply(to, text);
    else if (deps.sendTextFn) await deps.sendTextFn({ phone: to }, text);
    else await sendMetaWhatsAppAlert({ to, text, kind: 'direct_reply' });
  };
}

/**
 * JOIN / START / STOP keywords. Skips roster commands (the roster handled them). STOP and START work
 * even while sign-up is off. One failed message does not stop the others, so a STOP is never skipped.
 * Returns true when every text message in the payload was handled here.
 */
async function handleOnboardingPayload(
  ctx: ServerContext,
  body: unknown,
  deps: WhatsAppWebhookDeps
): Promise<boolean> {
  const secret = process.env.ONBOARDING_LINK_SECRET || '';
  const messages = extractTextMessages(body).filter(
    (m) => !isRosterCommand(m.body)
  );
  if (messages.length === 0) return false;
  const sb = isOnboardingOn() ? getServerSupabase() : null;
  const sessions = sb ? new SupabaseOnboardingSessions(sb) : null;

  let all = true;
  for (const m of messages) {
    try {
      const handled = await handleOnboardingText(m, {
        now: deps.now ?? (() => new Date()),
        secret,
        joinBaseUrl: joinBaseUrl(),
        sessions,
        optOuts: getDefaultOptOutStore(),
        reply: replyToPhone(ctx, deps),
      });
      if (!handled) all = false;
    } catch (err: any) {
      console.error('[WhatsApp onboarding] message failed:', err?.message || err);
    }
  }
  return all;
}

/**
 * Meta WhatsApp webhook: GET verification, POST messages. Deduplicates message IDs once,
 * routes roster commands and heartbeat button taps to the live roster first (tryHandleRosterPayload),
 * then 8:30 check-in taps and hidden-number / shared-contact flows, then JOIN / START / STOP keywords
 * (handleOnboardingText). Nothing else is stored (rule R11).
 * Needs req.rawBody (kept by createApp) for the X-Hub-Signature-256 check.
 */
export function mountWhatsApp(
  app: Express,
  ctx: ServerContext,
  deps: WhatsAppWebhookDeps = {}
) {
  const { rosterServices } = ctx;
  const memoryFallback = createInMemorySeenStore();
  let cachedSupabaseStore: SeenMessageStore | null = null;

  const getSeenStore = (): SeenMessageStore => {
    if (deps.seenStore) return deps.seenStore;
    if (cachedSupabaseStore) return cachedSupabaseStore;
    const sb = getServerSupabase();
    if (sb) {
      cachedSupabaseStore = createSupabaseSeenStore(sb, memoryFallback);
      return cachedSupabaseStore;
    }
    return memoryFallback;
  };

  // Webhook Verification (GET)
  app.get('/api/whatsapp/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    // No built-in fallback token: without META_VERIFY_TOKEN the webhook cannot be verified.
    const verifyToken = process.env.META_VERIFY_TOKEN || '';

    if (verifyToken && mode === 'subscribe' && token === verifyToken) {
      console.log('[Meta WhatsApp Webhook] Challenge verified successfully!');
      return res.type('text/plain').status(200).send(String(challenge ?? ''));
    }

    console.warn('[Meta WhatsApp Webhook] Verification token mismatch.');
    return res.sendStatus(403);
  });

  // Incoming WhatsApp Messages Webhook Handler (POST)
  app.post('/api/whatsapp/webhook', async (req: any, res) => {
    // 1. Verify X-Hub-Signature-256
    const signature = req.headers['x-hub-signature-256'] as string | undefined;
    const isValidSig = verifyMetaSignature(req.rawBody, signature);

    if (!isValidSig) {
      console.error('[Meta WhatsApp Webhook] Signature verification failed!');
      return res.status(401).json({ error: 'Invalid HMAC SHA-256 signature.' });
    }

    // 2. Respond 200 OK immediately
    res.status(200).send('EVENT_RECEIVED');

    // 3. Deduplicate message IDs once before roster, then process in background
    try {
      const filteredBody = await filterUnseenWebhookPayload(
        req.body,
        getSeenStore()
      );

      // Clinic desk roster commands (DELAY / OFF / RELIEVE / NIGHT / CLEAR) go to the live roster.
      const rosterHandledAll =
        !!rosterServices && (await tryHandleRosterPayload(rosterServices, filteredBody));

      // Runs even when the roster took every normal text: one payload can hold both kinds.
      await handleCheckinTaps(ctx, filteredBody, deps);
      await handleHiddenNumberAndContacts(ctx, filteredBody, deps);

      // JOIN / START / STOP (JOIN LAB answers with a one-time link to /join).
      const keywordsHandledAll = !rosterHandledAll && (await handleOnboardingPayload(ctx, filteredBody, deps));

      // Patients: emergency words, then the menu. Off unless WHATSAPP_PATIENT_MENU=true.
      await handlePatientNavigatorPayload(ctx, filteredBody, deps.patientMenu);
      if (rosterHandledAll || keywordsHandledAll) return;

      await processWhatsAppIncomingMessage(
        firestoreDb,
        filteredBody as Record<string, any>
      );
    } catch (err: any) {
      console.error('[Meta WhatsApp Webhook Exception]:', err?.message || err);
    }
  });
}
