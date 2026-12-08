import { publicDocRef } from '../providers/publishProvider.ts';
import express, { type Request, type RequestHandler, type Response, Router } from 'express';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import { readRosterEnv } from '../roster/rosterWebhook.ts';
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';
import { maskIdentifier } from '../site/accountDeletion.ts';

/**
 * T-03: Admin-only, idempotent account deletion executor (/api/admin/account-deletions).
 *
 * Firestore collections touched during deletion of a single account request:
 *   1. Deleted by document ID (doc(uid)):
 *      - users
 *      - patients
 *      - patient_passes
 *      - wallets
 *      - coin_wallets
 *   2. Deleted by userId == uid query:
 *      - users
 *      - patients
 *      - patient_passes
 *      - wallets
 *      - reward_ledger
 *      - telehealth_sessions
 *      - biometric_verifications
 *      - triage
 *      - triage_records
 *      - intake_notes
 *      - followups
 *      - feedback
 *      - pharmacy_consultations
 *      - doctor_triage_inquiries
 *      - doctor_private
 *   3. Deleted by phone fallback (when request identifier is a phone number):
 *      - patients (phone, whatsappPhone)
 *      - doctor_triage_inquiries (patientPhone)
 *      - whatsapp_sessions (doc id = phone, old WhatsApp bot sessions)
 *   4. Anonymised by userId == uid query (personal identifiers stripped; non-PII totals/counts kept):
 *      - orders
 *      - prescriptions
 *      - appointments
 *      - consultations
 *      - cases
 *      - referrals
 *      - reports
 *   5. Request & immutable audit record:
 *      - account_deletion_requests (marked status = 'done' with completedAt, raw PII redacted)
 *      - audit_logs (append-only non-PII completion entry; audit_logs is never deleted)
 *
 * Supabase tables touched when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured:
 *   - home_shifa_bookings (patient_phone)
 *   - hbcs_onboarding_queue (contact_whatsapp); the public lab or pharmacy document of each row is removed first,
 *     and a doctor's Honeybee tracking id is returned so the admin can revoke the signed profile there
 *   - roster_authorized_senders (phone_normalized)
 *   - whatsapp_onboarding_sessions (phone_normalized)
 *   - patients (external table if present; missing-table errors are ignored safely)
 *   - whatsapp_opt_outs is KEPT on purpose: it holds only a salted hash, so a deleted person who sent STOP is never messaged again.
 */

export const FIRESTORE_DELETE_BY_DOC_ID = [
  'users',
  'patients',
  'patient_passes',
  'wallets',
  'coin_wallets',
] as const;

export const FIRESTORE_DELETE_BY_USER_ID = [
  'users',
  'patients',
  'patient_passes',
  'wallets',
  'reward_ledger',
  'telehealth_sessions',
  'biometric_verifications',
  'triage',
  'triage_records',
  'intake_notes',
  'followups',
  'feedback',
  'pharmacy_consultations',
  'doctor_triage_inquiries',
  'doctor_private',
] as const;

export const FIRESTORE_ANONYMISE_BY_USER_ID = [
  'orders',
  'prescriptions',
  'appointments',
  'consultations',
  'cases',
  'referrals',
  'reports',
] as const;

const PII_FIELDS_TO_REDACT = [
  'patientName',
  'patientPhone',
  'patientAddress',
  'contactPhone',
  'customerName',
  'deliveryAddress',
  'fullName',
  'name',
  'email',
  'phone',
  'whatsappPhone',
  'notes',
  'patientNotes',
  'fileUrl',
  'fileName',
  'url',
  'summary',
] as const;

const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;

export interface DeletionRequestDoc {
  id: string;
  fullName?: string;
  identifier?: string;
  userId?: string;
  reason?: string | null;
  status?: string;
  createdAt?: string;
  completedAt?: string;
  completedBy?: string;
  deletionSummary?: AccountDeletionSummary;
}

export interface AccountDeletionSummary {
  authUid: string | null;
  authDeleted: boolean;
  firestoreDeleted: number;
  firestoreAnonymised: number;
  supabaseDeleted: number;
  supabaseSkipped: boolean;
  /** Revoke these in the Honeybee review console. */
  honeybeeTrackingIds?: string[];
}

export interface AccountDeletionAuthAdapter {
  findUid(params: { uid?: string; email?: string; phoneE164?: string }): Promise<string | null>;
  deleteUser(uid: string): Promise<boolean>;
}

export interface AccountDeletionFirestoreAdapter {
  listRequests(limit: number): Promise<DeletionRequestDoc[]>;
  getRequest(id: string): Promise<DeletionRequestDoc | null>;
  deleteUserDocuments(params: { uid: string | null; phoneVariants: string[] }): Promise<{
    deleted: number;
    anonymised: number;
  }>;
  markRequestDone(
    id: string,
    patch: {
      status: 'done';
      completedAt: string;
      completedBy: string;
      identifierMasked: string;
      ownershipVerifiedBy?: string;
      deletionSummary: AccountDeletionSummary;
    }
  ): Promise<void>;
  writeAuditLog?(entry: Record<string, unknown>): Promise<void>;
}

export interface AccountDeletionSupabaseAdapter {
  deleteMatchingRows(params: {
    uid: string | null;
    email: string | null;
    phoneVariants: string[];
    normalizedPkPhone: string | null;
  }): Promise<{ deleted: number; skipped: boolean; honeybeeTrackingIds?: string[] }>;
}

export interface AccountDeletionAdminDeps {
  auth: AccountDeletionAuthAdapter;
  firestore: AccountDeletionFirestoreAdapter;
  supabase: AccountDeletionSupabaseAdapter;
  now?: () => Date;
}

/** Builds clean phone variants (raw, 92..., +92..., 03...) so bookings saved in any format match. */
export function buildPhoneVariants(raw: string): { variants: string[]; normalizedPk: string | null; e164: string | null } {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('@')) {
    return { variants: [], normalizedPk: null, e164: null };
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7) {
    return { variants: [], normalizedPk: null, e164: null };
  }
  const set = new Set<string>([trimmed]);
  const pk = normalizePakistanPhone(trimmed);
  let normalizedPk: string | null = null;
  let e164: string | null = null;

  if (/^92\d{10}$/.test(pk)) {
    normalizedPk = pk;
    e164 = `+${pk}`;
    set.add(pk);
    set.add(`+${pk}`);
    set.add(`0${pk.slice(2)}`);
    set.add(`0${pk.slice(2, 5)}-${pk.slice(5)}`);
  } else if (trimmed.startsWith('+') && digits.length >= 10 && digits.length <= 15) {
    e164 = `+${digits}`;
    set.add(e164);
    set.add(digits);
  }
  return { variants: Array.from(set), normalizedPk, e164 };
}

function isMissingRelationOrColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '');
  return (
    code === '42P01' ||
    code === '42703' ||
    code === 'PGRST205' ||
    /does not exist|could not find the table/i.test(msg)
  );
}

/** Production Firebase Auth adapter using firebase-admin/auth. */
export function createFirebaseAuthDeletionAdapter(): AccountDeletionAuthAdapter {
  const isNotFound = (err: any) => err?.code === 'auth/user-not-found';
  return {
    async findUid({ uid, email, phoneE164 }) {
      const auth = getAdminAuth();
      if (uid) {
        try {
          const user = await auth.getUser(uid);
          return user.uid;
        } catch (err) {
          if (!isNotFound(err)) throw err;
        }
      }
      if (email) {
        try {
          const user = await auth.getUserByEmail(email);
          return user.uid;
        } catch (err) {
          if (!isNotFound(err)) throw err;
        }
      }
      if (phoneE164) {
        try {
          const user = await auth.getUserByPhoneNumber(phoneE164);
          return user.uid;
        } catch (err) {
          if (!isNotFound(err)) throw err;
        }
      }
      return null;
    },

    async deleteUser(uid: string) {
      try {
        await getAdminAuth().deleteUser(uid);
        return true;
      } catch (err) {
        if (isNotFound(err)) return false;
        throw err;
      }
    },
  };
}

/** Production Firestore adapter using firestoreDb from server/firestoreAdmin.ts (named database). */
export function createFirestoreDeletionAdapter(): AccountDeletionFirestoreAdapter {
  const deleteQueryDocs = async (
    collection: string,
    field: string,
    value: string,
    seenPaths: Set<string>
  ): Promise<number> => {
    let count = 0;
    const snap = await firestoreDb.collection(collection).where(field, '==', value).limit(500).get();
    for (const doc of snap.docs) {
      if (seenPaths.has(doc.ref.path)) continue;
      seenPaths.add(doc.ref.path);
      await doc.ref.delete();
      count += 1;
    }
    return count;
  };

  return {
    async listRequests(limit: number) {
      const snap = await firestoreDb.collection('account_deletion_requests').limit(limit).get();
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as DeletionRequestDoc)
        .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
    },

    async getRequest(id: string) {
      const doc = await firestoreDb.collection('account_deletion_requests').doc(id).get();
      if (!doc.exists) return null;
      return { id: doc.id, ...(doc.data() as Record<string, unknown>) } as DeletionRequestDoc;
    },

    async deleteUserDocuments({ uid, phoneVariants }) {
      const seenDeleted = new Set<string>();
      let deleted = 0;
      let anonymised = 0;

      if (uid) {
        for (const col of FIRESTORE_DELETE_BY_DOC_ID) {
          const ref = firestoreDb.collection(col).doc(uid);
          const snap = await ref.get();
          if (snap.exists && !seenDeleted.has(ref.path)) {
            seenDeleted.add(ref.path);
            await ref.delete();
            deleted += 1;
          }
        }

        for (const col of FIRESTORE_DELETE_BY_USER_ID) {
          deleted += await deleteQueryDocs(col, 'userId', uid, seenDeleted);
        }

        const nowIso = new Date().toISOString();
        for (const col of FIRESTORE_ANONYMISE_BY_USER_ID) {
          const snap = await firestoreDb.collection(col).where('userId', '==', uid).limit(500).get();
          for (const doc of snap.docs) {
            const data = doc.data() as Record<string, unknown>;
            const patch: Record<string, unknown> = {
              userId: null,
              anonymised: true,
              anonymisedAt: nowIso,
              updatedAt: nowIso,
            };
            for (const field of PII_FIELDS_TO_REDACT) {
              if (Object.prototype.hasOwnProperty.call(data, field)) {
                patch[field] = null;
              }
            }
            await doc.ref.update(patch);
            anonymised += 1;
          }
        }
      }

      // Fallback phone match for records created with phone numbers
      for (const phone of phoneVariants) {
        deleted += await deleteQueryDocs('patients', 'phone', phone, seenDeleted);
        deleted += await deleteQueryDocs('patients', 'whatsappPhone', phone, seenDeleted);
        deleted += await deleteQueryDocs('doctor_triage_inquiries', 'patientPhone', phone, seenDeleted);

        // Old WhatsApp bot sessions (doc id = the number Meta sent, e.g. 923001234567). Rule R11.
        const waRef = firestoreDb.collection('whatsapp_sessions').doc(phone);
        if (!seenDeleted.has(waRef.path)) {
          const waSnap = await waRef.get();
          if (waSnap.exists) {
            seenDeleted.add(waRef.path);
            await waRef.delete();
            deleted += 1;
          }
        }
      }

      return { deleted, anonymised };
    },

    async markRequestDone(id, patch) {
      await firestoreDb.collection('account_deletion_requests').doc(id).update({
        status: patch.status,
        completedAt: patch.completedAt,
        completedBy: patch.completedBy,
        ownershipVerifiedBy: patch.ownershipVerifiedBy ?? patch.completedBy,
        fullName: '[deleted]',
        identifier: patch.identifierMasked,
        reason: null,
        deletionSummary: patch.deletionSummary,
        updatedAt: patch.completedAt,
        serverUpdated: FieldValue.serverTimestamp(),
      });
    },

    async writeAuditLog(entry) {
      await firestoreDb.collection('audit_logs').add({
        ...entry,
        timestamp: FieldValue.serverTimestamp(),
      });
    },
  };
}

/** Production Supabase adapter following server/admin/mountQueues.ts (readRosterEnv + service-role key). */
export function createSupabaseDeletionAdapter(
  clientOverride?: SupabaseClient | null,
  deletePublicDoc: (collection: string, docId: string) => Promise<unknown> = (collection, docId) =>
    firestoreDb.collection(collection).doc(docId).delete()
): AccountDeletionSupabaseAdapter {
  const resolveClient = (): SupabaseClient | null => {
    if (clientOverride !== undefined) return clientOverride;
    const env = readRosterEnv();
    if (!env.supabaseUrl || !env.serviceRoleKey) return null;
    return createClient(env.supabaseUrl, env.serviceRoleKey, { auth: { persistSession: false } });
  };

  return {
    async deleteMatchingRows({ uid, email, phoneVariants, normalizedPkPhone }) {
      const sb = resolveClient();
      if (!sb) {
        return { deleted: 0, skipped: true };
      }

      let deleted = 0;
      let honeybeeTrackingIds: string[] = [];

      if (phoneVariants.length > 0) {
        const homeRes = await sb
          .from('home_shifa_bookings')
          .delete()
          .in('patient_phone', phoneVariants)
          .select('id');
        if (homeRes.error && !isMissingRelationOrColumnError(homeRes.error)) {
          throw new Error(`Supabase home_shifa_bookings delete failed: ${homeRes.error.message}`);
        }
        deleted += (homeRes.data ?? []).length;

        const applications = await sb.from('hbcs_onboarding_queue').select('*').in('contact_whatsapp', phoneVariants);
        if (applications.error && !isMissingRelationOrColumnError(applications.error)) {
          throw new Error(`Supabase hbcs_onboarding_queue read failed: ${applications.error.message}`);
        }
        for (const row of applications.data ?? []) {
          const listing = publicDocRef(row);
          if (listing) await deletePublicDoc(listing.collection, listing.docId);
        }
        honeybeeTrackingIds = (applications.data ?? []).map((r) => r.honeybee_tracking_id).filter((t) => typeof t === 'string' && t);
        // Logged too: after the rows are gone this is the only other record of what to revoke.
        if (honeybeeTrackingIds.length > 0) console.warn(`[Account Deletion Admin] revoke at Honeybee: ${honeybeeTrackingIds.join(', ')}`);

        const onbRes = await sb
          .from('hbcs_onboarding_queue')
          .delete()
          .in('contact_whatsapp', phoneVariants)
          .select('id');
        if (onbRes.error && !isMissingRelationOrColumnError(onbRes.error)) {
          throw new Error(`Supabase hbcs_onboarding_queue delete failed: ${onbRes.error.message}`);
        }
        deleted += (onbRes.data ?? []).length;
      }

      if (normalizedPkPhone) {
        const senderRes = await sb
          .from('roster_authorized_senders')
          .delete()
          .eq('phone_normalized', normalizedPkPhone)
          .select('phone_normalized');
        if (senderRes.error && !isMissingRelationOrColumnError(senderRes.error)) {
          throw new Error(`Supabase roster_authorized_senders delete failed: ${senderRes.error.message}`);
        }
        deleted += (senderRes.data ?? []).length;

        const waSessionRes = await sb
          .from('whatsapp_onboarding_sessions')
          .delete()
          .eq('phone_normalized', normalizedPkPhone)
          .select('phone_normalized');
        if (waSessionRes.error && !isMissingRelationOrColumnError(waSessionRes.error)) {
          throw new Error(`Supabase whatsapp_onboarding_sessions delete failed: ${waSessionRes.error.message}`);
        }
        deleted += (waSessionRes.data ?? []).length;
      }

      // External `patients` table (if present on this Supabase instance): best-effort delete by phone/email/uid.
      const externalChecks: Array<{ column: string; values: string[] }> = [];
      if (phoneVariants.length > 0) externalChecks.push({ column: 'phone', values: phoneVariants });
      if (email) externalChecks.push({ column: 'email', values: [email] });
      if (uid) externalChecks.push({ column: 'user_id', values: [uid] });

      for (const check of externalChecks) {
        const res = await sb.from('patients').delete().in(check.column, check.values).select('id');
        if (res.error && !isMissingRelationOrColumnError(res.error)) {
          throw new Error(`Supabase patients delete failed: ${res.error.message}`);
        }
        deleted += (res.data ?? []).length;
      }

      return { deleted, skipped: false, ...(honeybeeTrackingIds.length > 0 ? { honeybeeTrackingIds } : {}) };
    },
  };
}

/**
 * Admin router for listing and executing account deletion requests.
 * Guarded by `requireAdmin` (verifies Firebase admin ID token with revocation check).
 */
export function createAccountDeletionAdminRouter(params: {
  requireAdmin: RequestHandler;
  deps?: AccountDeletionAdminDeps;
}): Router {
  const router = Router();
  const deps: AccountDeletionAdminDeps = params.deps ?? {
    auth: createFirebaseAuthDeletionAdapter(),
    firestore: createFirestoreDeletionAdapter(),
    supabase: createSupabaseDeletionAdapter(),
  };
  const nowFn = deps.now ?? (() => new Date());

  router.use(params.requireAdmin);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const rawLimit = Number(req.query?.limit);
      const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 200) : 50;
      const requests = await deps.firestore.listRequests(limit);
      return res.json({ success: true, requests });
    } catch (err: any) {
      console.error('[Account Deletion Admin] list failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Failed to list account deletion requests.' });
    }
  });

  router.post('/:id/execute', express.json({ limit: '4kb' }), async (req: any, res: Response) => {
    const id = String(req.params.id || '').trim();
    if (!SAFE_ID.test(id)) {
      return res.status(400).json({ success: false, error: 'Invalid deletion request id.' });
    }

    const bodyUid = typeof req.body?.uid === 'string' ? req.body.uid.trim() : '';
    if (bodyUid && !SAFE_ID.test(bodyUid)) {
      return res.status(400).json({ success: false, error: 'Invalid uid override.' });
    }

    try {
      const requestDoc = await deps.firestore.getRequest(id);
      if (!requestDoc) {
        return res.status(404).json({ success: false, error: 'Account deletion request not found.' });
      }

      // Idempotency: a request already marked done is a pure no-op on subsequent runs.
      if (requestDoc.status === 'done') {
        return res.status(200).json({
          success: true,
          id,
          status: 'done',
          alreadyDone: true,
          completedAt: requestDoc.completedAt ?? null,
          summary: requestDoc.deletionSummary ?? null,
        });
      }

      // The public form is unauthenticated: anyone can type anyone's phone or email. The admin must
      // confirm ownership (e.g. a WhatsApp/email reply from that number/address) before anything is deleted.
      if (req.body?.ownershipVerified !== true) {
        return res.status(409).json({
          success: false,
          error:
            'Confirm ownership first: verify the request came from the owner of this phone/email, then resend with {"ownershipVerified": true}.',
        });
      }

      const rawIdentifier = typeof requestDoc.identifier === 'string' ? requestDoc.identifier.trim() : '';
      const email = rawIdentifier.includes('@') ? rawIdentifier.toLowerCase() : null;
      const phoneInfo = buildPhoneVariants(rawIdentifier);
      const candidateUid = bodyUid || (typeof requestDoc.userId === 'string' ? requestDoc.userId.trim() : '') || undefined;

      // 1. Find the Firebase Auth user (deleted LAST, so a run that fails halfway can be repeated:
      //    once the Auth user is gone, an email/phone request can no longer be traced back to its uid).
      const resolvedUid = await deps.auth.findUid({
        uid: candidateUid,
        email: email ?? undefined,
        phoneE164: phoneInfo.e164 ?? undefined,
      });

      // 2. Delete / anonymise user's Firestore documents
      const fsResult = await deps.firestore.deleteUserDocuments({
        uid: resolvedUid ?? candidateUid ?? null,
        phoneVariants: phoneInfo.variants,
      });

      // 3. Delete matching Supabase rows if any
      const sbResult = await deps.supabase.deleteMatchingRows({
        uid: resolvedUid ?? candidateUid ?? null,
        email,
        phoneVariants: phoneInfo.variants,
        normalizedPkPhone: phoneInfo.normalizedPk,
      });

      // 4. Only now delete the Firebase Auth user
      const authDeleted = resolvedUid ? await deps.auth.deleteUser(resolvedUid) : false;

      // 5. Mark request done with completion timestamp and redact raw PII
      const completedAt = nowFn().toISOString();
      const completedBy = String(req.user?.uid || req.user?.email || 'admin');
      const summary: AccountDeletionSummary = {
        authUid: resolvedUid ?? candidateUid ?? null,
        authDeleted,
        firestoreDeleted: fsResult.deleted,
        firestoreAnonymised: fsResult.anonymised,
        supabaseDeleted: sbResult.deleted,
        supabaseSkipped: sbResult.skipped,
        ...(sbResult.honeybeeTrackingIds ? { honeybeeTrackingIds: sbResult.honeybeeTrackingIds } : {}),
      };

      await deps.firestore.markRequestDone(id, {
        status: 'done',
        completedAt,
        completedBy,
        identifierMasked: maskIdentifier(rawIdentifier),
        ownershipVerifiedBy: completedBy,
        deletionSummary: summary,
      });

      if (deps.firestore.writeAuditLog) {
        void deps.firestore
          .writeAuditLog({
            action: 'account_deletion_executed',
            requestId: id,
            actorUid: completedBy,
            identifierMasked: maskIdentifier(rawIdentifier),
            completedAt,
            summary,
          })
          .catch(() => undefined);
      }

      return res.status(200).json({
        success: true,
        id,
        status: 'done',
        alreadyDone: false,
        completedAt,
        summary,
      });
    } catch (err: any) {
      console.error('[Account Deletion Admin] execute failed:', err?.message || err);
      return res.status(500).json({ success: false, error: 'Failed to execute account deletion request.' });
    }
  });

  return router;
}
