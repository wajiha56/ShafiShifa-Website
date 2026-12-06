import express, { type Request, type RequestHandler, type Response, Router } from 'express';
import { firestoreDb, FieldValue } from '../firestoreAdmin.ts';
import { buildPublicProviderFields, resolveZone } from '../directory/publicProviderFields.ts';

/**
 * T-02: Delete CNIC, PMDC card, and payment receipt base64 scans once an admin
 * approves or rejects a provider application, plus an idempotent admin backfill
 * route to purge images from applications decided more than 14 days ago.
 *
 * Security & data rules:
 * - Never log image data or full document payloads.
 * - Remove ONLY sensitive scan image fields; keep every other field (including
 *   profilePhotoDataUrl, qualifications, specialty, etc.) unchanged.
 * - Write masked cnicLast4 ("***-1234") only when a CNIC number with >= 4 digits
 *   is known; omit cnicLast4 otherwise.
 * - Pending applications always keep their images until decided.
 */

export const SENSITIVE_SCAN_IMAGE_FIELDS = [
  'cnicFrontDataUrl',
  'cnicBackDataUrl',
  'pmdcCardDataUrls',
  'pmdcCardDataUrl',
  'paymentReceiptDataUrl',
] as const;

export const PROVIDER_APPLICATION_COLLECTIONS = ['doctors', 'pharmacies', 'labs'] as const;
export type ProviderCollection = (typeof PROVIDER_APPLICATION_COLLECTIONS)[number];
export type ProviderDecision = 'approved' | 'rejected';

const DEFAULT_PURGE_AGE_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DECIDED_STATUSES = new Set(['verified', 'approved', 'rejected']);

/** Returns "***-1234" when at least 4 digits are present in the CNIC, else undefined (omit). */
export function maskCnicLast4(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  // Already masked (e.g. "***-1234")
  if (/^\*{3}-\d{4}$/.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 4) return undefined;
  return `***-${digits.slice(-4)}`;
}

/** True if the document contains any non-empty CNIC, PMDC card, or payment receipt scan field. */
export function hasSensitiveScanImages(data: Record<string, unknown> | null | undefined): boolean {
  if (!data) return false;
  for (const field of SENSITIVE_SCAN_IMAGE_FIELDS) {
    const val = data[field];
    if (typeof val === 'string' && val.length > 0) return true;
    if (Array.isArray(val) && val.length > 0) return true;
  }
  return false;
}

/**
 * Builds an update patch that removes all sensitive scan image fields present on a doc
 * and writes decision + purge metadata, leaving every other field untouched.
 */
export function buildScanPurgePatch(params: {
  docData: Record<string, unknown> | null | undefined;
  cnicSource?: unknown;
  decision: ProviderDecision;
  decidedBy: string;
  decidedAt: string;
  imagesPurgedAt: string;
  deleteFieldValue: unknown;
}): Record<string, unknown> {
  const patch: Record<string, unknown> = {
    decision: params.decision,
    decidedBy: params.decidedBy,
    decidedAt: params.decidedAt,
    imagesPurgedAt: params.imagesPurgedAt,
  };

  const cnicLast4 =
    maskCnicLast4(params.cnicSource) ??
    maskCnicLast4(params.docData?.cnicNumber) ??
    maskCnicLast4(params.docData?.cnicLast4);
  if (cnicLast4) {
    patch.cnicLast4 = cnicLast4;
  }

  for (const field of SENSITIVE_SCAN_IMAGE_FIELDS) {
    if (params.docData && Object.prototype.hasOwnProperty.call(params.docData, field)) {
      patch[field] = params.deleteFieldValue;
    }
  }

  return patch;
}

function parseTimestampMs(raw: unknown): number | null {
  if (typeof raw === 'string' && raw.trim()) {
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? ms : null;
  }
  if (raw && typeof (raw as { toMillis?: unknown }).toMillis === 'function') {
    const ms = (raw as { toMillis: () => number }).toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

function inferDecisionFromDoc(data: Record<string, unknown>): ProviderDecision | null {
  if (data.decision === 'approved' || data.decision === 'rejected') return data.decision;
  const status = String(data.verificationStatus || data.status || '').toLowerCase();
  if (status === 'verified' || status === 'approved') return 'approved';
  if (status === 'rejected') return 'rejected';
  return null;
}

function isPendingApplication(data: Record<string, unknown>): boolean {
  const s = String(data.status || '').toLowerCase();
  const vs = String(data.verificationStatus || '').toLowerCase();
  if (s === 'pending' || vs === 'pending') return true;
  if (!DECIDED_STATUSES.has(s) && !DECIDED_STATUSES.has(vs)) return true;
  return false;
}

export interface ProviderDocSnapshot {
  id: string;
  data: Record<string, unknown>;
}

/** Storage abstraction so production uses Firestore (named DB) and tests use an in-memory fake. */
export interface ProviderAdminStore {
  getDeleteFieldValue(): unknown;
  getDoc(collection: string, id: string): Promise<Record<string, unknown> | null>;
  listDocs(collection: ProviderCollection, limit: number): Promise<ProviderDocSnapshot[]>;
  updateDoc(collection: string, id: string, patch: Record<string, unknown>): Promise<void>;
  upsertPublicMirror(publicColl: string, targetId: string, fields: Record<string, unknown>): Promise<void>;
  deletePublicMirrors(publicColl: string, targetId: string): Promise<void>;
  writeAuditLog(entry: Record<string, unknown>): Promise<void>;
  /** Executes approve/reject mutations atomically when backed by Firestore batch. */
  commitDecisionBatch(ops: {
    mainColl: string;
    mainId: string;
    mainPatch: Record<string, unknown>;
    doctorPrivatePatch?: Record<string, unknown> | null;
    publicMirror?: {
      publicColl: string;
      mode: 'upsert' | 'delete';
      fields?: Record<string, unknown>;
    };
    auditEntry: Record<string, unknown>;
  }): Promise<void>;
}

/** Production Firestore store using firestoreDb from server/firestoreAdmin.ts (named DB). */
export function createFirestoreProviderAdminStore(): ProviderAdminStore {
  return {
    getDeleteFieldValue: () => FieldValue.delete(),

    async getDoc(collection, id) {
      const snap = await firestoreDb.collection(collection).doc(id).get();
      return snap.exists ? ((snap.data() || {}) as Record<string, unknown>) : null;
    },

    async listDocs(collection, limit) {
      const snap = await firestoreDb.collection(collection).limit(limit).get();
      return snap.docs.map((d) => ({ id: d.id, data: (d.data() || {}) as Record<string, unknown> }));
    },

    async updateDoc(collection, id, patch) {
      await firestoreDb.collection(collection).doc(id).update(patch);
    },

    async upsertPublicMirror(publicColl, targetId, fields) {
      const pubSnap = await firestoreDb.collection(publicColl).where('originalProviderId', '==', targetId).get();
      if (!pubSnap.empty) {
        await pubSnap.docs[0].ref.update(fields);
      } else {
        await firestoreDb.collection(publicColl).add({ ...fields, originalProviderId: targetId });
      }
    },

    async deletePublicMirrors(publicColl, targetId) {
      const pubSnap = await firestoreDb.collection(publicColl).where('originalProviderId', '==', targetId).get();
      const batch = firestoreDb.batch();
      pubSnap.forEach((pubDoc) => batch.delete(pubDoc.ref));
      if (!pubSnap.empty) await batch.commit();
    },

    async writeAuditLog(entry) {
      await firestoreDb.collection('audit_logs').add(entry);
    },

    async commitDecisionBatch(ops) {
      const batch = firestoreDb.batch();
      const mainRef = firestoreDb.collection(ops.mainColl).doc(ops.mainId);
      batch.update(mainRef, ops.mainPatch);

      if (ops.doctorPrivatePatch) {
        const privRef = firestoreDb.collection('doctor_private').doc(ops.mainId);
        batch.update(privRef, ops.doctorPrivatePatch);
      }

      if (ops.publicMirror) {
        const pubSnap = await firestoreDb
          .collection(ops.publicMirror.publicColl)
          .where('originalProviderId', '==', ops.mainId)
          .get();
        if (ops.publicMirror.mode === 'upsert' && ops.publicMirror.fields) {
          if (!pubSnap.empty) {
            batch.update(pubSnap.docs[0].ref, ops.publicMirror.fields);
          } else {
            const newPubRef = firestoreDb.collection(ops.publicMirror.publicColl).doc();
            batch.set(newPubRef, { ...ops.publicMirror.fields, originalProviderId: ops.mainId });
          }
        } else if (ops.publicMirror.mode === 'delete') {
          pubSnap.forEach((pubDoc) => batch.delete(pubDoc.ref));
        }
      }

      const auditRef = firestoreDb.collection('audit_logs').doc();
      batch.set(auditRef, ops.auditEntry);

      await batch.commit();
    },
  };
}

/**
 * Handler for POST /api/admin/verify-provider.
 * Approving or rejecting removes CNIC, PMDC card, and payment receipt base64 images
 * from both doctor_private/{id} and the provider document, writes cnicLast4 (when
 * known), decision, decidedBy, decidedAt, and imagesPurgedAt, and leaves all other
 * fields unchanged.
 */
export function createVerifyProviderHandler(params: {
  store?: ProviderAdminStore;
  defaultAdminEmail: string;
  now?: () => Date;
}): RequestHandler {
  const store = params.store ?? createFirestoreProviderAdminStore();
  const nowFn = params.now ?? (() => new Date());

  return async (req: any, res: Response) => {
    try {
      const { providerId, doctorId, role = 'doctor', action, reason } = req.body || {};
      const adminEmail = req.user?.email || req.user?.uid || params.defaultAdminEmail;
      const targetId = typeof (providerId || doctorId) === 'string' ? String(providerId || doctorId).trim() : '';

      if (!targetId || !action) {
        return res.status(400).json({ success: false, error: 'Provider ID and action are required.' });
      }

      const privateColl: ProviderCollection =
        role === 'pharmacy' ? 'pharmacies' : role === 'lab' ? 'labs' : 'doctors';
      const publicColl =
        role === 'pharmacy' ? 'pharmacies_public' : role === 'lab' ? 'labs_public' : 'doctors_public';

      const providerData = await store.getDoc(privateColl, targetId);
      if (!providerData) {
        return res.status(404).json({ success: false, error: 'Provider record not found in database.' });
      }

      const doctorPrivateData = role === 'doctor' ? await store.getDoc('doctor_private', targetId) : null;
      const docName = String(providerData.fullName || providerData.name || 'Provider');
      const nowDate = nowFn();
      const timestamp = nowDate.toISOString();
      const cnicSource = doctorPrivateData?.cnicNumber ?? providerData.cnicNumber;

      if (action === 'approve') {
        // Only real values go public; a missing zone, licence, fee or schedule stays null (PROMPT 0 rule 5).
        const fields = buildPublicProviderFields(providerData);
        const matchedZone = resolveZone(fields.zoneId);

        if (matchedZone && (!matchedZone.verified || matchedZone.lat === null || matchedZone.lng === null)) {
          return res.status(400).json({
            success: false,
            error: `Cannot approve provider: Selected Union Council "${matchedZone.nameEn}" lacks verified geographical coordinates in zones.json.`,
          });
        }

        const licenseNumber = fields.licenseNumber;
        const statusExpiresAt = new Date(nowDate.getTime() + 4 * 60 * 60 * 1000).toISOString();

        const deleteFieldValue = store.getDeleteFieldValue();
        const mainPurge = buildScanPurgePatch({
          docData: providerData,
          cnicSource,
          decision: 'approved',
          decidedBy: adminEmail,
          decidedAt: timestamp,
          imagesPurgedAt: timestamp,
          deleteFieldValue,
        });

        const doctorPrivatePatch = doctorPrivateData
          ? buildScanPurgePatch({
              docData: doctorPrivateData,
              cnicSource,
              decision: 'approved',
              decidedBy: adminEmail,
              decidedAt: timestamp,
              imagesPurgedAt: timestamp,
              deleteFieldValue,
            })
          : null;

        await store.commitDecisionBatch({
          mainColl: privateColl,
          mainId: targetId,
          mainPatch: {
            ...mainPurge,
            status: 'verified',
            verificationStatus: 'verified',
            rejectionReason: null,
            verifiedAt: timestamp,
            verifiedBy: adminEmail,
            updatedAt: timestamp,
          },
          doctorPrivatePatch,
          publicMirror: {
            publicColl,
            mode: 'upsert',
            fields: {
              ...fields,
              role,
              status: 'ONLINE',
              statusExpiresAt,
              verifiedAt: timestamp,
              isDemo: false,
            },
          },
          auditEntry: {
            action: `Approved Provider: ${docName}`,
            performed_by: adminEmail,
            details: `${licenseNumber ? `Verified license #${licenseNumber} against official registry.` : 'No licence number on file.'} Note: ${reason || 'Approved by admin.'}`,
            timestamp,
            targetId,
            targetType: role,
          },
        });

        return res.json({
          success: true,
          status: 'verified',
          imagesPurgedAt: timestamp,
          message: `${docName} (${role}) approved and published live.`,
        });
      }

      if (action === 'reject' || action === 'suspend') {
        if (!reason || typeof reason !== 'string' || !reason.trim()) {
          return res.status(400).json({ success: false, error: 'A written reason is required for rejection or suspension.' });
        }

        const newStatus = action === 'suspend' ? 'suspended' : 'rejected';
        const isReject = action === 'reject';

        const deleteFieldValue = isReject ? store.getDeleteFieldValue() : undefined;
        const mainPurge = isReject
          ? buildScanPurgePatch({
              docData: providerData,
              cnicSource,
              decision: 'rejected',
              decidedBy: adminEmail,
              decidedAt: timestamp,
              imagesPurgedAt: timestamp,
              deleteFieldValue,
            })
          : {};

        const doctorPrivatePatch =
          isReject && doctorPrivateData
            ? buildScanPurgePatch({
                docData: doctorPrivateData,
                cnicSource,
                decision: 'rejected',
                decidedBy: adminEmail,
                decidedAt: timestamp,
                imagesPurgedAt: timestamp,
                deleteFieldValue,
              })
            : null;

        await store.commitDecisionBatch({
          mainColl: privateColl,
          mainId: targetId,
          mainPatch: {
            ...mainPurge,
            status: newStatus,
            verificationStatus: newStatus,
            rejectionReason: reason,
            updatedAt: timestamp,
          },
          doctorPrivatePatch,
          publicMirror: {
            publicColl,
            mode: 'delete',
          },
          auditEntry: {
            action: `${action === 'suspend' ? 'Suspended' : 'Rejected'} Provider: ${docName}`,
            performed_by: adminEmail,
            details: `Reason: ${reason}. Public mirror record deleted.`,
            timestamp,
            targetId,
            targetType: role,
          },
        });

        return res.json({
          success: true,
          status: newStatus,
          ...(isReject ? { imagesPurgedAt: timestamp } : {}),
          message: `${docName} (${role}) ${action === 'suspend' ? 'suspended' : 'rejected'}. Public listing deleted.`,
        });
      }

      return res.status(400).json({ success: false, error: 'Invalid action. Must be approve, reject, or suspend.' });
    } catch (err: any) {
      // Never log document payloads or image data
      console.error('Error in /api/admin/verify-provider:', err?.message || 'Unknown error');
      return res.status(500).json({ success: false, error: err?.message || 'Server error processing provider verification.' });
    }
  };
}

export interface PurgeDecidedScansResult {
  cutoffIso: string;
  minAgeDays: number;
  scanned: number;
  purged: number;
  skippedPending: number;
  skippedTooRecent: number;
  skippedAlreadyPurged: number;
}

/**
 * Idempotent sweep that purges CNIC, PMDC card, and payment receipt base64 images
 * from provider applications decided more than `minAgeDays` (default 14) days ago.
 * Pending applications and applications decided within the last 14 days are untouched.
 */
export async function purgeDecidedProviderScans(params: {
  store: ProviderAdminStore;
  now?: () => Date;
  minAgeDays?: number;
  limitPerCollection?: number;
}): Promise<PurgeDecidedScansResult> {
  const nowDate = (params.now ?? (() => new Date()))();
  const nowIso = nowDate.toISOString();
  const minAgeDays = params.minAgeDays ?? DEFAULT_PURGE_AGE_DAYS;
  const cutoffMs = nowDate.getTime() - minAgeDays * MS_PER_DAY;
  const cutoffIso = new Date(cutoffMs).toISOString();
  const limit = params.limitPerCollection ?? 500;

  let scanned = 0;
  let purged = 0;
  let skippedPending = 0;
  let skippedTooRecent = 0;
  let skippedAlreadyPurged = 0;

  for (const coll of PROVIDER_APPLICATION_COLLECTIONS) {
    const docs = await params.store.listDocs(coll, limit);
    for (const { id, data } of docs) {
      scanned += 1;

      if (isPendingApplication(data)) {
        skippedPending += 1;
        continue;
      }

      const decision = inferDecisionFromDoc(data);
      if (!decision) {
        skippedPending += 1;
        continue;
      }

      const decidedAtMs =
        parseTimestampMs(data.decidedAt) ??
        parseTimestampMs(data.verifiedAt) ??
        parseTimestampMs(data.updatedAt);

      if (decidedAtMs === null || decidedAtMs >= cutoffMs) {
        skippedTooRecent += 1;
        continue;
      }

      const doctorPrivateData = coll === 'doctors' ? await params.store.getDoc('doctor_private', id) : null;
      const mainHasImages = hasSensitiveScanImages(data);
      const privateHasImages = hasSensitiveScanImages(doctorPrivateData);

      // Idempotent no-op when images are already gone
      if (!mainHasImages && !privateHasImages) {
        skippedAlreadyPurged += 1;
        continue;
      }

      const decidedAtIso = new Date(decidedAtMs).toISOString();
      const decidedBy = String(data.decidedBy || data.verifiedBy || 'admin');
      const cnicSource = doctorPrivateData?.cnicNumber ?? data.cnicNumber;

      const deleteFieldValue = params.store.getDeleteFieldValue();

      if (mainHasImages) {
        const mainPatch = buildScanPurgePatch({
          docData: data,
          cnicSource,
          decision,
          decidedBy,
          decidedAt: decidedAtIso,
          imagesPurgedAt: nowIso,
          deleteFieldValue,
        });
        await params.store.updateDoc(coll, id, mainPatch);
      }

      if (coll === 'doctors' && doctorPrivateData && privateHasImages) {
        const privPatch = buildScanPurgePatch({
          docData: doctorPrivateData,
          cnicSource,
          decision,
          decidedBy,
          decidedAt: decidedAtIso,
          imagesPurgedAt: nowIso,
          deleteFieldValue,
        });
        await params.store.updateDoc('doctor_private', id, privPatch);
      }

      purged += 1;
    }
  }

  return {
    cutoffIso,
    minAgeDays,
    scanned,
    purged,
    skippedPending,
    skippedTooRecent,
    skippedAlreadyPurged,
  };
}

/** Admin-only router exposing POST /purge-decided-scans (mounted at /api/admin/providers). */
export function createProviderScanPurgeRouter(params: {
  requireAdmin: RequestHandler;
  store?: ProviderAdminStore;
  now?: () => Date;
}): Router {
  const router = Router();
  const store = params.store ?? createFirestoreProviderAdminStore();

  router.use(params.requireAdmin);

  router.post('/purge-decided-scans', express.json({ limit: '4kb' }), async (req: Request, res: Response) => {
    try {
      const rawDays = req.body?.minAgeDays;
      const minAgeDays =
        rawDays !== undefined && Number.isFinite(Number(rawDays)) && Number(rawDays) >= 1 && Number(rawDays) <= 365
          ? Math.trunc(Number(rawDays))
          : DEFAULT_PURGE_AGE_DAYS;

      const result = await purgeDecidedProviderScans({
        store,
        now: params.now,
        minAgeDays,
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      // Never log document payloads or image data
      console.error('Error in /api/admin/providers/purge-decided-scans:', err?.message || 'Unknown error');
      return res.status(500).json({ success: false, error: 'Failed to purge decided provider scans.' });
    }
  });

  return router;
}
