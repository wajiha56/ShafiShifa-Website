import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import { verifyMetaSignature, processWhatsAppIncomingMessage } from '../whatsappOnboardingBot.ts';
import { tryHandleRosterPayload } from '../roster/rosterWebhook.ts';
import type { ServerContext } from '../serverContext.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { extractTextMessages } from '../../src/roster/whatsappRosterRoute.ts';
import { isRosterCommand } from '../../src/roster/createGujranwalaWebhook.ts';
import { handleOnboardingText } from './providerOnboarding.ts';
import { MIN_ONBOARDING_SECRET_LENGTH } from './joinToken.ts';
import { getServerSupabase, SupabaseOnboardingSessions } from './SupabaseOnboardingSessions.ts';

/** Base of the one-time join link. The /join page lives on this website (shafishifa.com), not the app repo. */
export function joinBaseUrl(): string {
  const base = (process.env.APP_URL || '').trim().replace(/\/+$/, '') || 'https://shafishifa.com';
  return `${base}/join`;
}

/**
 * Provider JOIN / STOP keywords (WA-1). Skips roster commands (the roster handled them), and does
 * nothing when Supabase or a valid ONBOARDING_LINK_SECRET is missing. Returns true when every text
 * message in the payload was handled here.
 */
async function handleOnboardingPayload(ctx: ServerContext, body: unknown): Promise<boolean> {
  const secret = process.env.ONBOARDING_LINK_SECRET || '';
  if (secret.length < MIN_ONBOARDING_SECRET_LENGTH) return false;
  const messages = extractTextMessages(body).filter((m) => !isRosterCommand(m.body));
  if (messages.length === 0) return false;
  const sb = getServerSupabase();
  if (!sb) return false;

  const sessions = new SupabaseOnboardingSessions(sb);
  const reply = ctx.rosterServices
    ? (to: string, text: string) => ctx.rosterServices!.reply(to, text)
    : async (to: string, text: string) => {
        await sendMetaWhatsAppAlert({ to, text });
      };
  let all = true;
  for (const m of messages) {
    const handled = await handleOnboardingText(
      { from: m.from, body: m.body },
      { now: () => new Date(), secret, joinBaseUrl: joinBaseUrl(), sessions, reply }
    );
    if (!handled) all = false;
  }
  return all;
}

/**
 * Meta WhatsApp webhook: GET verification, POST messages. Roster commands and heartbeat
 * button taps go to the live roster first (tryHandleRosterPayload), then provider JOIN / STOP keywords
 * (handleOnboardingText). Nothing else is stored (rule R11).
 * Needs req.rawBody (kept by createApp) for the X-Hub-Signature-256 check.
 */
export function mountWhatsApp(app: Express, ctx: ServerContext) {
  const { rosterServices } = ctx;
  // =========================================================================
  // Meta WhatsApp Cloud API Onboarding Webhooks (Active if WHATSAPP_BOT_ENABLED=true)
  // =========================================================================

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

    // 3. Process message in background
    try {
      // Clinic desk roster commands (DELAY / OFF / RELIEVE / NIGHT / CLEAR) go to the live roster.
      if (rosterServices && (await tryHandleRosterPayload(rosterServices, req.body))) return;
      // Provider sign-up keywords (JOIN LAB, STOP, ...) answer with a one-time link to /join.
      if (await handleOnboardingPayload(ctx, req.body)) return;
      await processWhatsAppIncomingMessage(firestoreDb, req.body);
    } catch (err: any) {
      console.error('[Meta WhatsApp Webhook Exception]:', err?.message || err);
    }
  });
}
