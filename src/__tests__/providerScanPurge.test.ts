// @vitest-environment node
// T-02: Delete CNIC, PMDC card, and payment receipt scans on approve/reject + 14-day idempotent purge.
import type { AddressInfo } from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import express, { type RequestHandler } from 'express';
import {
  createProviderScanPurgeRouter,
  createVerifyProviderHandler,
  maskCnicLast4,
  type ProviderAdminStore,
  type ProviderCollection,
} from '../../server/admin/providerScanPurge';

const DELETE_SENTINEL = Symbol('DELETE_FIELD');
const FAKE_CNIC_FRONT = 'data:image/jpeg;base64,/9j/FAKE_CNIC_FRONT_SCAN_SECRET_DATA';
const FAKE_CNIC_BACK = 'data:image/jpeg;base64,/9j/FAKE_CNIC_BACK_SCAN_SECRET_DATA';
const FAKE_PMDC_SCAN = 'data:image/png;base64,iVBORw0KGgoFAKE_PMDC_CARD_SCAN';
const FAKE_RECEIPT = 'data:image/jpeg;base64,/9j/FAKE_PAYMENT_RECEIPT_SCAN';
const FAKE_PROFILE_PHOTO = 'data:image/jpeg;base64,/9j/PUBLIC_PROFILE_PHOTO_KEEP_ME';

function applyPatch(target: Record<string, unknown>, patch: Record<string, unknown>) {
  for (const [k, v] of Object.entries(patch)) {
    if (v === DELETE_SENTINEL) {
      delete target[k];
    } else {
      target[k] = v;
    }
  }
}

function createFakeProviderStore(initial: Record<string, Record<string, Record<string, unknown>>>) {
  const db = new Map<string, Map<string, Record<string, unknown>>>();
  for (const [coll, docs] of Object.entries(initial)) {
    const m = new Map<string, Record<string, unknown>>();
    for (const [id, data] of Object.entries(docs)) {
      m.set(id, { ...data });
    }
    db.set(coll, m);
  }
  const getColl = (coll: string) => {
    if (!db.has(coll)) db.set(coll, new Map());
    return db.get(coll)!;
  };

  let updateCalls = 0;
  const auditLogs: Array<Record<string, unknown>> = [];

  const store: ProviderAdminStore = {
    getDeleteFieldValue: () => DELETE_SENTINEL,
    async getDoc(collection, id) {
      const doc = getColl(collection).get(id);
      return doc ? { ...doc } : null;
    },
    async listDocs(collection: ProviderCollection, limit: number) {
      return Array.from(getColl(collection).entries())
        .slice(0, limit)
        .map(([id, data]) => ({ id, data: { ...data } }));
    },
    async updateDoc(collection, id, patch) {
      updateCalls += 1;
      const doc = getColl(collection).get(id);
      if (!doc) throw new Error(`Missing ${collection}/${id}`);
      applyPatch(doc, patch);
    },
    async upsertPublicMirror(publicColl, targetId, fields) {
      getColl(publicColl).set(targetId, { ...fields, originalProviderId: targetId });
    },
    async deletePublicMirrors(publicColl, targetId) {
      getColl(publicColl).delete(targetId);
    },
    async writeAuditLog(entry) {
      auditLogs.push(entry);
    },
    async commitDecisionBatch(ops) {
      updateCalls += 1;
      const mainDoc = getColl(ops.mainColl).get(ops.mainId);
      if (!mainDoc) throw new Error(`Missing ${ops.mainColl}/${ops.mainId}`);
      applyPatch(mainDoc, ops.mainPatch);

      if (ops.doctorPrivatePatch) {
        const privDoc = getColl('doctor_private').get(ops.mainId);
        if (!privDoc) throw new Error(`Missing doctor_private/${ops.mainId}`);
        applyPatch(privDoc, ops.doctorPrivatePatch);
      }

      if (ops.publicMirror) {
        if (ops.publicMirror.mode === 'upsert' && ops.publicMirror.fields) {
          getColl(ops.publicMirror.publicColl).set(ops.mainId, {
            ...ops.publicMirror.fields,
            originalProviderId: ops.mainId,
          });
        } else if (ops.publicMirror.mode === 'delete') {
          getColl(ops.publicMirror.publicColl).delete(ops.mainId);
        }
      }

      auditLogs.push(ops.auditEntry);
    },
  };

  return {
    store,
    getDocSync: (coll: string, id: string) => getColl(coll).get(id),
    getUpdateCalls: () => updateCalls,
    resetUpdateCalls: () => {
      updateCalls = 0;
    },
    auditLogs,
  };
}

const fakeRequireAdmin: RequestHandler = (req: any, res, next) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ success: false, error: 'Unauthorized' });
  const token = auth.slice(7);
  if (token === 'admin-token') {
    req.user = { uid: 'admin-1', email: 'reviewer@shafishifa.com', admin: true };
    return next();
  }
  return res.status(403).json({ success: false, error: 'Forbidden' });
};

async function withServer<T>(app: express.Express, fn: (baseUrl: string) => Promise<T>): Promise<T> {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe('T-02: CNIC, PMDC card, and receipt scan purge', () => {
  it('masks CNIC last 4 digits and omits when unknown', () => {
    expect(maskCnicLast4('34101-1231234')).toBe('***-1234');
    expect(maskCnicLast4('34101-1234567-1')).toBe('***-5671');
    expect(maskCnicLast4('***-1234')).toBe('***-1234');
    expect(maskCnicLast4('')).toBeUndefined();
    expect(maskCnicLast4('123')).toBeUndefined();
    expect(maskCnicLast4(null)).toBeUndefined();
  });

  it('approve and reject both purge scan images, keep other fields intact, and never log image data', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const fake = createFakeProviderStore({
      doctors: {
        doc_approve: {
          fullName: 'Dr. Ayesha Tariq',
          specialty: 'Medicine',
          pmdcNumber: 'PMDC-55112',
          profilePhotoDataUrl: FAKE_PROFILE_PHOTO,
          paymentReceiptDataUrl: FAKE_RECEIPT, // legacy field directly on doctors doc
          status: 'pending',
          verificationStatus: 'pending',
        },
        doc_reject: {
          fullName: 'Dr. Salman',
          specialty: 'Surgery',
          pmdcNumber: 'PMDC-99881',
          profilePhotoDataUrl: FAKE_PROFILE_PHOTO,
          status: 'pending',
          verificationStatus: 'pending',
        },
      },
      doctor_private: {
        doc_approve: {
          userId: 'uid_ayesha',
          cnicNumber: '34101-1234567-1',
          transactionId: 'TX-4455',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
          cnicBackDataUrl: FAKE_CNIC_BACK,
          pmdcCardDataUrls: [FAKE_PMDC_SCAN],
          paymentReceiptDataUrl: FAKE_RECEIPT,
        },
        doc_reject: {
          userId: 'uid_salman',
          // No cnicNumber -> cnicLast4 must be omitted
          transactionId: 'TX-7788',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
          cnicBackDataUrl: FAKE_CNIC_BACK,
          pmdcCardDataUrls: [FAKE_PMDC_SCAN],
          paymentReceiptDataUrl: FAKE_RECEIPT,
        },
      },
    });

    const fixedNow = () => new Date('2026-12-09T15:00:00.000Z');
    const app = express();
    app.use(express.json());
    app.post(
      '/api/admin/verify-provider',
      fakeRequireAdmin,
      createVerifyProviderHandler({
        store: fake.store,
        defaultAdminEmail: 'admin@shafishifa.com',
        now: fixedNow,
      })
    );

    try {
      await withServer(app, async (base) => {
        // 1. Approve doc_approve
        const approveRes = await fetch(`${base}/api/admin/verify-provider`, {
          method: 'POST',
          headers: { Authorization: 'Bearer admin-token', 'Content-Type': 'application/json' },
          body: JSON.stringify({ doctorId: 'doc_approve', role: 'doctor', action: 'approve' }),
        });
        expect(approveRes.status).toBe(200);

        const approvedMain = fake.getDocSync('doctors', 'doc_approve')!;
        const approvedPriv = fake.getDocSync('doctor_private', 'doc_approve')!;

        // Scan images removed from both docs
        expect(approvedMain.paymentReceiptDataUrl).toBeUndefined();
        expect(approvedPriv.cnicFrontDataUrl).toBeUndefined();
        expect(approvedPriv.cnicBackDataUrl).toBeUndefined();
        expect(approvedPriv.pmdcCardDataUrls).toBeUndefined();
        expect(approvedPriv.paymentReceiptDataUrl).toBeUndefined();

        // Decision & masked metadata written
        expect(approvedPriv).toMatchObject({
          cnicLast4: '***-5671',
          decision: 'approved',
          decidedBy: 'reviewer@shafishifa.com',
          decidedAt: '2026-12-09T15:00:00.000Z',
          imagesPurgedAt: '2026-12-09T15:00:00.000Z',
        });
        expect(approvedMain).toMatchObject({
          cnicLast4: '***-5671',
          decision: 'approved',
          decidedBy: 'reviewer@shafishifa.com',
          decidedAt: '2026-12-09T15:00:00.000Z',
          imagesPurgedAt: '2026-12-09T15:00:00.000Z',
        });

        // Everything else stays unchanged (including public profile photo & transactionId)
        expect(approvedMain.profilePhotoDataUrl).toBe(FAKE_PROFILE_PHOTO);
        expect(approvedMain.fullName).toBe('Dr. Ayesha Tariq');
        expect(approvedPriv.transactionId).toBe('TX-4455');

        // 2. Reject doc_reject (CNIC unknown -> cnicLast4 omitted)
        const rejectRes = await fetch(`${base}/api/admin/verify-provider`, {
          method: 'POST',
          headers: { Authorization: 'Bearer admin-token', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            doctorId: 'doc_reject',
            role: 'doctor',
            action: 'reject',
            reason: 'Blurred PMDC card',
          }),
        });
        expect(rejectRes.status).toBe(200);

        const rejectedMain = fake.getDocSync('doctors', 'doc_reject')!;
        const rejectedPriv = fake.getDocSync('doctor_private', 'doc_reject')!;

        expect(rejectedPriv.cnicFrontDataUrl).toBeUndefined();
        expect(rejectedPriv.cnicBackDataUrl).toBeUndefined();
        expect(rejectedPriv.pmdcCardDataUrls).toBeUndefined();
        expect(rejectedPriv.paymentReceiptDataUrl).toBeUndefined();
        expect(rejectedPriv).toMatchObject({
          decision: 'rejected',
          decidedBy: 'reviewer@shafishifa.com',
          decidedAt: '2026-12-09T15:00:00.000Z',
          imagesPurgedAt: '2026-12-09T15:00:00.000Z',
        });
        expect('cnicLast4' in rejectedPriv).toBe(false);
        expect('cnicLast4' in rejectedMain).toBe(false);
        expect(rejectedMain.profilePhotoDataUrl).toBe(FAKE_PROFILE_PHOTO);
        expect(rejectedPriv.transactionId).toBe('TX-7788');
      });

      // Confirm no image data was ever logged
      const allLogs = [...logSpy.mock.calls, ...warnSpy.mock.calls, ...errSpy.mock.calls]
        .flat()
        .map(String)
        .join('\n');
      expect(allLogs).not.toContain('FAKE_CNIC_FRONT');
      expect(allLogs).not.toContain('FAKE_PAYMENT_RECEIPT');
      expect(allLogs).not.toContain('FAKE_PMDC_CARD');
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
      errSpy.mockRestore();
    }
  });

  it('backfill purge deletes scans decided >14 days ago, keeps pending and recent images, and is idempotent', async () => {
    let nowMs = Date.parse('2026-12-25T12:00:00.000Z');
    const fake = createFakeProviderStore({
      doctors: {
        // Pending application from 30 days ago -> MUST keep images
        doc_pending: {
          fullName: 'Dr. Pending',
          status: 'pending',
          verificationStatus: 'pending',
          createdAt: '2026-11-25T12:00:00.000Z',
          updatedAt: '2026-11-25T12:00:00.000Z',
        },
        // Decided 5 days ago -> MUST keep images until >14 days
        doc_recent: {
          fullName: 'Dr. Recent',
          status: 'verified',
          verificationStatus: 'verified',
          verifiedAt: '2026-12-20T12:00:00.000Z',
          verifiedBy: 'admin@shafishifa.com',
        },
        // Decided 20 days ago before T-02 -> MUST be purged
        doc_old_approved: {
          fullName: 'Dr. Old Approved',
          profilePhotoDataUrl: FAKE_PROFILE_PHOTO,
          status: 'verified',
          verificationStatus: 'verified',
          verifiedAt: '2026-12-05T12:00:00.000Z',
          verifiedBy: 'old-admin@shafishifa.com',
        },
      },
      doctor_private: {
        doc_pending: {
          cnicNumber: '34101-1111111-1',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
          paymentReceiptDataUrl: FAKE_RECEIPT,
        },
        doc_recent: {
          cnicNumber: '34101-2222222-2',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
        },
        doc_old_approved: {
          cnicNumber: '34101-9871234',
          transactionId: 'OLD-TX-1',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
          cnicBackDataUrl: FAKE_CNIC_BACK,
          pmdcCardDataUrls: [FAKE_PMDC_SCAN],
          paymentReceiptDataUrl: FAKE_RECEIPT,
        },
      },
      pharmacies: {
        // Rejected 18 days ago -> MUST be purged
        ph_old_rejected: {
          fullName: 'Old Pharmacy',
          status: 'rejected',
          verificationStatus: 'rejected',
          updatedAt: '2026-12-07T12:00:00.000Z',
          cnicFrontDataUrl: FAKE_CNIC_FRONT,
          paymentReceiptDataUrl: FAKE_RECEIPT,
        },
      },
    });

    const app = express();
    app.use(
      '/api/admin/providers',
      createProviderScanPurgeRouter({
        requireAdmin: fakeRequireAdmin,
        store: fake.store,
        now: () => new Date(nowMs),
      })
    );

    await withServer(app, async (base) => {
      // Unauthorised caller refused
      const unauth = await fetch(`${base}/api/admin/providers/purge-decided-scans`, { method: 'POST' });
      expect(unauth.status).toBe(401);

      // First purge run
      const first = await fetch(`${base}/api/admin/providers/purge-decided-scans`, {
        method: 'POST',
        headers: { Authorization: 'Bearer admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(first.status).toBe(200);
      const firstBody = await first.json();
      expect(firstBody).toMatchObject({
        success: true,
        minAgeDays: 14,
        scanned: 4,
        purged: 2,
        skippedPending: 1,
        skippedTooRecent: 1,
        skippedAlreadyPurged: 0,
      });

      // Pending application KEPT its images
      expect(fake.getDocSync('doctor_private', 'doc_pending')?.cnicFrontDataUrl).toBe(FAKE_CNIC_FRONT);
      expect(fake.getDocSync('doctor_private', 'doc_pending')?.paymentReceiptDataUrl).toBe(FAKE_RECEIPT);

      // Recently decided (<14 days) KEPT its images
      expect(fake.getDocSync('doctor_private', 'doc_recent')?.cnicFrontDataUrl).toBe(FAKE_CNIC_FRONT);

      // Old decided doctor (>14 days) PURGED, metadata written, other fields kept
      const oldPriv = fake.getDocSync('doctor_private', 'doc_old_approved')!;
      expect(oldPriv.cnicFrontDataUrl).toBeUndefined();
      expect(oldPriv.cnicBackDataUrl).toBeUndefined();
      expect(oldPriv.pmdcCardDataUrls).toBeUndefined();
      expect(oldPriv.paymentReceiptDataUrl).toBeUndefined();
      expect(oldPriv).toMatchObject({
        cnicLast4: '***-1234',
        decision: 'approved',
        decidedBy: 'old-admin@shafishifa.com',
        decidedAt: '2026-12-05T12:00:00.000Z',
        imagesPurgedAt: '2026-12-25T12:00:00.000Z',
        transactionId: 'OLD-TX-1',
      });
      expect(fake.getDocSync('doctors', 'doc_old_approved')?.profilePhotoDataUrl).toBe(FAKE_PROFILE_PHOTO);

      // Old rejected pharmacy (>14 days) PURGED, cnicLast4 omitted since unknown
      const oldPh = fake.getDocSync('pharmacies', 'ph_old_rejected')!;
      expect(oldPh.cnicFrontDataUrl).toBeUndefined();
      expect(oldPh.paymentReceiptDataUrl).toBeUndefined();
      expect(oldPh).toMatchObject({
        fullName: 'Old Pharmacy',
        decision: 'rejected',
        decidedAt: '2026-12-07T12:00:00.000Z',
        imagesPurgedAt: '2026-12-25T12:00:00.000Z',
      });
      expect('cnicLast4' in oldPh).toBe(false);

      // Second run is an idempotent no-op (zero writes, original imagesPurgedAt preserved)
      fake.resetUpdateCalls();
      nowMs += 60 * 60 * 1000;
      const second = await fetch(`${base}/api/admin/providers/purge-decided-scans`, {
        method: 'POST',
        headers: { Authorization: 'Bearer admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(second.status).toBe(200);
      const secondBody = await second.json();
      expect(secondBody).toMatchObject({
        success: true,
        purged: 0,
        skippedPending: 1,
        skippedTooRecent: 1,
        skippedAlreadyPurged: 2,
      });
      expect(fake.getUpdateCalls()).toBe(0);
      expect(fake.getDocSync('doctor_private', 'doc_old_approved')?.imagesPurgedAt).toBe('2026-12-25T12:00:00.000Z');
    });
  });
});
