import crypto from 'crypto';
import type { Firestore } from 'firebase-admin/firestore';

export function verifyMetaSignature(rawBody: Buffer | undefined, signatureHeader: string | undefined): boolean {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret || !rawBody || !signatureHeader) {
    return false;
  }

  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function processWhatsAppIncomingMessage(
  firestoreDb: Firestore,
  body: Record<string, any>
): Promise<void> {
  const entry = body?.entry?.[0];
  const changes = entry?.changes?.[0];
  const messages = changes?.value?.messages;

  if (!Array.isArray(messages) || messages.length === 0) {
    return;
  }

  const msg = messages[0];
  const from = typeof msg?.from === 'string' ? msg.from : 'unknown';
  const text = typeof msg?.text?.body === 'string' ? msg.text.body.slice(0, 500) : '';

  await firestoreDb.collection('whatsapp_sessions').doc(from).set(
    {
      phone: from,
      lastMessage: text,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}
