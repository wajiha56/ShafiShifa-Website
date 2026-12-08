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
  extractTextMessages,
} from '../../src/roster/whatsappRosterRoute.ts';
import {
  isRosterCommand,
  normalizePakistanPhone,
} from '../../src/roster/createGujranwalaWebhook.ts';
import {
  buildBareJoinReply,
  buildStopReply,
  handleOnboardingText,
  HIDDEN_NUMBER_CONTACT_REQUEST_BODY,
  HIDDEN_NUMBER_ROSTER_REPLY,
  NUMBER_SHARED_DESK_NOTE,
  parseOnboardingKeyword,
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
}

/** Sign-up works only with a valid link secret and Supabase; without them do not ask anyone for a number. */
function isOnboardingOn(): boolean {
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
  const sendTo = deps.sendTextFn ?? ((r: Recipient, text: string) => sendText(r, text));
  const requestContact = deps.sendContactRequestFn ?? ((r: Recipient, text: string) => sendContactRequest(r, text));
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
      await attempt('stop reply', () => sendTo(to, buildStopReply()));
    } else if (intent?.kind === 'join' && isOnboardingOn()) {
      await attempt('join number request', () => requestContact(to, HIDDEN_NUMBER_CONTACT_REQUEST_BODY));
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

/**
 * Provider JOIN / STOP keywords (WA-1). Skips roster commands (the roster handled them), and does
 * nothing when Supabase or a valid ONBOARDING_LINK_SECRET is missing. Returns true when every text
 * message in the payload was handled here.
 */
async function handleOnboardingPayload(
  ctx: ServerContext,
  body: unknown,
  deps: WhatsAppWebhookDeps
): Promise<boolean> {
  const secret = process.env.ONBOARDING_LINK_SECRET || '';
  if (secret.length < MIN_ONBOARDING_SECRET_LENGTH) return false;
  const messages = extractTextMessages(body).filter(
    (m) => !isRosterCommand(m.body)
  );
  if (messages.length === 0) return false;
  const sb = getServerSupabase();
  if (!sb) return false;

  const sessions = new SupabaseOnboardingSessions(sb);
  const reply = ctx.rosterServices
    ? (to: string, text: string) => ctx.rosterServices!.reply(to, text)
    : deps.sendTextFn
      ? async (to: string, text: string) => {
          await deps.sendTextFn!({ phone: to }, text);
        }
      : async (to: string, text: string) => {
          await sendMetaWhatsAppAlert({ to, text });
        };

  let all = true;
  for (const m of messages) {
    const handled = await handleOnboardingText(
      { from: m.from, body: m.body },
      {
        now: () => new Date(),
        secret,
        joinBaseUrl: joinBaseUrl(),
        sessions,
        reply,
      }
    );
    if (!handled) all = false;
  }
  return all;
}

/**
 * Meta WhatsApp webhook: GET verification, POST messages. Deduplicates message IDs once,
 * routes roster commands and heartbeat button taps to the live roster first (tryHandleRosterPayload),
 * then hidden-number / shared-contact flows, then provider JOIN / STOP keywords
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
      await handleHiddenNumberAndContacts(ctx, filteredBody, deps);
      if (rosterHandledAll) return;

      // Provider sign-up keywords (JOIN LAB, STOP, ...) answer with a one-time link to /join.
      if (await handleOnboardingPayload(ctx, filteredBody, deps)) return;

      await processWhatsAppIncomingMessage(
        firestoreDb,
        filteredBody as Record<string, any>
      );
    } catch (err: any) {
      console.error('[Meta WhatsApp Webhook Exception]:', err?.message || err);
    }
  });
}
