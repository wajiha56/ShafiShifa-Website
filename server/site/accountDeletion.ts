import express, { type Request, type Response, Router } from 'express';
import rateLimit, { ipKeyGenerator, type Store } from 'express-rate-limit';
import { createSupabaseRateLimitStore } from '../security/supabaseRateLimitStore.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { maskPhone } from '../admin/queueAdmin.ts';

/**
 * POST /api/account-deletion — public "delete my account" form (/delete-account).
 * The browser no longer writes to Firestore directly (T-01); the server validates,
 * rate-limits, saves to `account_deletion_requests` in the named database, and
 * alerts the admin via the existing Meta WhatsApp helper (T-03).
 *   201 saved · 400 invalid · 429 slow down · 503 storage unavailable
 */

export interface AccountDeletionInput {
  fullName: string;
  identifier: string;
  reason?: string;
}

export interface AccountDeletionRecord extends AccountDeletionInput {
  status: 'pending';
  requestSource: 'web_form_unauthenticated';
  createdAt: string;
}

export type AccountDeletionStore = (record: AccountDeletionRecord) => Promise<string | void>;
export type AccountDeletionAdminNotifier = (
  record: AccountDeletionRecord,
  requestId?: string
) => Promise<unknown>;

const LIMITS = { fullName: 150, identifier: 200, reason: 1000 } as const;
const ALLOWED_KEYS = new Set(['fullName', 'identifier', 'reason', 'website']);

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '');

/** Masks email or phone so admin alerts never broadcast full PII in plaintext. */
export function maskIdentifier(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  if (s.includes('@')) {
    const [local, domain] = s.split('@');
    const visible = local.slice(0, 2);
    return `${visible}***@${domain || '***'}`;
  }
  return maskPhone(s);
}

export const defaultAccountDeletionNotifier: AccountDeletionAdminNotifier = async (record, requestId) => {
  const ref = requestId ? ` (${requestId})` : '';
  await sendMetaWhatsAppAlert({
    text:
      `New Shafi Shifa account deletion request${ref}. ` +
      `Identifier: ${maskIdentifier(record.identifier)}. ` +
      `Target: 48 hours. Verify the owner first, then POST /api/admin/account-deletions/${requestId || '<id>'}/execute with {"ownershipVerified":true}.`,
  });
};

export function validateAccountDeletion(
  body: unknown
): { ok: true; value: AccountDeletionInput } | { ok: false; error: string; bot?: true } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Invalid request.' };
  const data = body as Record<string, unknown>;
  if (Object.keys(data).some((k) => !ALLOWED_KEYS.has(k))) return { ok: false, error: 'Invalid request.' };
  // Honeypot: real users never fill the hidden "website" field.
  if (clean(data.website)) return { ok: false, error: 'Invalid request.', bot: true };

  const fullName = clean(data.fullName);
  const identifier = clean(data.identifier);
  const reason = clean(data.reason);
  if (!fullName || fullName.length > LIMITS.fullName) return { ok: false, error: 'Please enter your full name.' };
  if (!identifier || identifier.length > LIMITS.identifier) {
    return { ok: false, error: 'Please enter the phone number or email on your account.' };
  }
  if (reason.length > LIMITS.reason) return { ok: false, error: 'Reason is too long (1000 characters max).' };
  return { ok: true, value: reason ? { fullName, identifier, reason } : { fullName, identifier } };
}

export function createAccountDeletionRouter(params: {
  store: AccountDeletionStore | null;
  now?: () => Date;
  max?: number;
  rateLimitStore?: Store;
  notifyAdmin?: AccountDeletionAdminNotifier;
}): Router {
  const router = Router();
  const notifyAdmin = params.notifyAdmin ?? defaultAccountDeletionNotifier;
  router.use(
    '/',
    rateLimit({
      windowMs: 60 * 60_000,
      max: params.max ?? 5,
      store: params.rateLimitStore ?? createSupabaseRateLimitStore({ prefix: 'account-deletion' }),
      keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : 'account-deletion'),
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, error: 'Too many requests. Please try later or email privacy@shafishifa.com.' },
    })
  );
  router.post('/', express.json({ limit: '8kb' }), async (req: Request, res: Response) => {
    const v = validateAccountDeletion(req.body);
    // Pretend success to bots so they don't learn about the honeypot.
    if (v.ok === false) return v.bot ? res.status(201).json({ success: true }) : res.status(400).json({ success: false, error: v.error });
    if (!params.store) return res.status(503).json({ success: false, error: 'Unable to submit right now.' });
    try {
      const record: AccountDeletionRecord = {
        ...v.value,
        status: 'pending',
        requestSource: 'web_form_unauthenticated',
        createdAt: (params.now?.() ?? new Date()).toISOString(),
      };
      const savedId = await params.store(record);
      const requestId = typeof savedId === 'string' && savedId ? savedId : undefined;
      // Tell the admin on WhatsApp (best effort; never blocks the user's confirmation).
      void Promise.resolve(notifyAdmin(record, requestId)).catch(() => undefined);
      return res.status(201).json({ success: true });
    } catch (err) {
      console.error('[Shafi Shifa] account deletion save failed', err instanceof Error ? err.message : err);
      return res.status(503).json({ success: false, error: 'Unable to submit right now.' });
    }
  });
  return router;
}

/** Firestore-backed store, using the named database from firestoreAdmin (never the default one). */
export const firestoreAccountDeletionStore: AccountDeletionStore = async (record) => {
  const { firestoreDb, FieldValue } = await import('../firestoreAdmin.ts');
  const docRef = await firestoreDb.collection('account_deletion_requests').add({
    ...record,
    serverCreated: FieldValue.serverTimestamp(),
  });
  return docRef.id;
};
