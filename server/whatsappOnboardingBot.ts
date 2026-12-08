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

/**
 * Messages that are not roster commands or provider JOIN / STOP keywords. Rule R11 (owner, 7 Dec 2026):
 * message bodies are never stored and a number is kept only to reply, so this stores and sends nothing.
 * Kept under the same name and signature so existing imports compile.
 */
export async function processWhatsAppIncomingMessage(
  _firestoreDb: Firestore,
  _body: Record<string, any>
): Promise<void> {
  return;
}
