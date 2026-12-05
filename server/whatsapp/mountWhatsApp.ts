import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import { verifyMetaSignature, processWhatsAppIncomingMessage } from '../whatsappOnboardingBot.ts';
import { tryHandleRosterPayload } from '../roster/rosterWebhook.ts';
import type { ServerContext } from '../serverContext.ts';

/**
 * Meta WhatsApp webhook: GET verification, POST messages. Roster commands and heartbeat
 * button taps go to the live roster first (tryHandleRosterPayload), the rest to the onboarding bot.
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
      await processWhatsAppIncomingMessage(firestoreDb, req.body);
    } catch (err: any) {
      console.error('[Meta WhatsApp Webhook Exception]:', err?.message || err);
    }
  });
}
