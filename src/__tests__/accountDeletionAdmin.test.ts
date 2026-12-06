// @vitest-environment node
// T-03: Account deletion admin alert + idempotent admin execution route.
import type { AddressInfo } from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import express, { type RequestHandler } from 'express';
import {
  createAccountDeletionRouter,
  maskIdentifier,
  type AccountDeletionRecord,
} from '../../server/site/accountDeletion';
import {
  buildPhoneVariants,
  createAccountDeletionAdminRouter,
  type AccountDeletionAdminDeps,
  type DeletionRequestDoc,
} from '../../server/admin/accountDeletionAdmin';

async function withServer<T>(app: express.Express, fn: (baseUrl: string) => Promise<T>): Promise<T> {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

/** Mimics server/security/authMiddleware.ts requireAdmin: 401 if no Bearer token, 403 if not admin. */
const fakeRequireAdmin: RequestHandler = (req: any, res, next) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Missing admin Authorization Bearer token.' });
  }
  const token = auth.slice(7);
  if (token === 'valid-admin-token') {
    req.user = { uid: 'admin-uid-1', email: 'admin@shafishifa.com', admin: true, role: 'admin' };
    return next();
  }
  if (token === 'non-admin-user-token') {
    return res.status(403).json({ success: false, error: 'Forbidden: Admin privileges required.' });
  }
  return res.status(401).json({ success: false, error: 'Unauthorized: Invalid token.' });
};

function createFakeDeletionDeps(initialRequests: DeletionRequestDoc[], existingAuthUsers: Record<string, string>) {
  const requests = new Map<string, DeletionRequestDoc>(
    initialRequests.map((r) => [r.id, { ...r }])
  );
  const authByKey = new Map<string, string>(Object.entries(existingAuthUsers));
  const deletedUids: string[] = [];
  const fsDeleteCalls: Array<{ uid: string | null; phoneVariants: string[] }> = [];
  const sbDeleteCalls: Array<{ uid: string | null; email: string | null; phoneVariants: string[] }> = [];
  const auditLogs: Array<Record<string, unknown>> = [];
  let clockMs = Date.parse('2026-12-09T14:30:00.000Z');

  const deps: AccountDeletionAdminDeps = {
    now: () => new Date(clockMs),
    auth: {
      async findUid({ uid, email, phoneE164 }) {
        if (uid && Array.from(authByKey.values()).includes(uid)) return uid;
        if (email && authByKey.has(email)) return authByKey.get(email)!;
        if (phoneE164 && authByKey.has(phoneE164)) return authByKey.get(phoneE164)!;
        return null;
      },
      async deleteUser(uid) {
        deletedUids.push(uid);
        for (const [k, v] of authByKey.entries()) {
          if (v === uid) authByKey.delete(k);
        }
        return true;
      },
    },
    firestore: {
      async listRequests(limit) {
        return Array.from(requests.values()).slice(0, limit);
      },
      async getRequest(id) {
        const found = requests.get(id);
        return found ? { ...found } : null;
      },
      async deleteUserDocuments(params) {
        fsDeleteCalls.push(params);
        return { deleted: 4, anonymised: 2 };
      },
      async markRequestDone(id, patch) {
        const existing = requests.get(id);
        if (!existing) throw new Error('not found');
        requests.set(id, {
          ...existing,
          status: patch.status,
          completedAt: patch.completedAt,
          completedBy: patch.completedBy,
          fullName: '[deleted]',
          identifier: patch.identifierMasked,
          reason: null,
          deletionSummary: patch.deletionSummary,
        });
      },
      async writeAuditLog(entry) {
        auditLogs.push(entry);
      },
    },
    supabase: {
      async deleteMatchingRows(params) {
        sbDeleteCalls.push({
          uid: params.uid,
          email: params.email,
          phoneVariants: params.phoneVariants,
        });
        return { deleted: params.phoneVariants.length > 0 ? 1 : 0, skipped: false };
      },
    },
  };

  return {
    deps,
    requests,
    deletedUids,
    fsDeleteCalls,
    sbDeleteCalls,
    auditLogs,
    advanceClockMs(ms: number) {
      clockMs += ms;
    },
  };
}

describe('T-03: Public request triggers admin alert', () => {
  it('notifies admin on a new valid request and never blocks on alert errors', async () => {
    const alerts: Array<{ record: AccountDeletionRecord; requestId?: string }> = [];
    const app = express();
    app.use(
      '/api/account-deletion',
      createAccountDeletionRouter({
        store: async () => 'req_abc_123',
        notifyAdmin: async (record, requestId) => {
          alerts.push({ record, requestId });
        },
      })
    );

    await withServer(app, async (base) => {
      const res = await fetch(`${base}/api/account-deletion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: 'Ayesha', identifier: '0300-1234567' }),
      });
      expect(res.status).toBe(201);
      // Honeypot bot should NOT trigger admin alert
      const botRes = await fetch(`${base}/api/account-deletion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: 'Bot', identifier: '0300', website: 'http://spam.test' }),
      });
      expect(botRes.status).toBe(201);
    });

    await new Promise((r) => setTimeout(r, 10));
    expect(alerts).toHaveLength(1);
    expect(alerts[0].requestId).toBe('req_abc_123');
    expect(maskIdentifier('0300-1234567')).toBe('0300***567');
    expect(maskIdentifier('patient@example.com')).toBe('pa***@example.com');
  });

  it('still returns 201 if the admin notification rejects', async () => {
    const failingNotifier = vi.fn().mockRejectedValue(new Error('whatsapp down'));
    const app = express();
    app.use(
      '/api/account-deletion',
      createAccountDeletionRouter({
        store: async () => 'req_fail_alert',
        notifyAdmin: failingNotifier,
      })
    );
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/api/account-deletion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: 'Bilal', identifier: 'bilal@example.com' }),
      });
      expect(res.status).toBe(201);
    });
    expect(failingNotifier).toHaveBeenCalledTimes(1);
  });
});

describe('T-03: Admin account-deletion execution route', () => {
  it('refuses unauthorised callers (401 without token, 403 for non-admin) without deleting anything', async () => {
    const fake = createFakeDeletionDeps(
      [{ id: 'req_1', fullName: 'Ali', identifier: 'ali@example.com', status: 'pending' }],
      { 'ali@example.com': 'uid_ali' }
    );
    const app = express();
    app.use('/api/admin/account-deletions', createAccountDeletionAdminRouter({ requireAdmin: fakeRequireAdmin, deps: fake.deps }));

    await withServer(app, async (base) => {
      const noToken = await fetch(`${base}/api/admin/account-deletions/req_1/execute`, { method: 'POST' });
      expect(noToken.status).toBe(401);

      const nonAdmin = await fetch(`${base}/api/admin/account-deletions/req_1/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer non-admin-user-token' },
      });
      expect(nonAdmin.status).toBe(403);

      const listUnauth = await fetch(`${base}/api/admin/account-deletions`);
      expect(listUnauth.status).toBe(401);
    });

    expect(fake.deletedUids).toHaveLength(0);
    expect(fake.fsDeleteCalls).toHaveLength(0);
    expect(fake.sbDeleteCalls).toHaveLength(0);
    expect(fake.requests.get('req_1')?.status).toBe('pending');
  });

  it('executes Auth, Firestore, and Supabase deletion, marks request done with timestamp, and makes the second run a no-op', async () => {
    const fake = createFakeDeletionDeps(
      [{ id: 'req_42', fullName: 'Fatima', identifier: '0300-7654321', status: 'pending', createdAt: '2026-12-09T10:00:00.000Z' }],
      { '+923007654321': 'uid_fatima' }
    );
    const app = express();
    app.use('/api/admin/account-deletions', createAccountDeletionAdminRouter({ requireAdmin: fakeRequireAdmin, deps: fake.deps }));

    await withServer(app, async (base) => {
      // Without the ownership confirmation nothing is deleted
      const unverified = await fetch(`${base}/api/admin/account-deletions/req_42/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(unverified.status).toBe(409);
      expect(fake.deletedUids).toEqual([]);
      expect(fake.fsDeleteCalls).toHaveLength(0);

      // First run: executes deletion across Auth, Firestore, Supabase and marks request done
      const first = await fetch(`${base}/api/admin/account-deletions/req_42/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownershipVerified: true }),
      });
      expect(first.status).toBe(200);
      const firstBody = await first.json();
      expect(firstBody).toMatchObject({
        success: true,
        id: 'req_42',
        status: 'done',
        alreadyDone: false,
        completedAt: '2026-12-09T14:30:00.000Z',
        summary: {
          authUid: 'uid_fatima',
          authDeleted: true,
          firestoreDeleted: 4,
          firestoreAnonymised: 2,
          supabaseDeleted: 1,
          supabaseSkipped: false,
        },
      });

      // Request record is marked done and raw PII is redacted
      const saved = fake.requests.get('req_42');
      expect(saved?.status).toBe('done');
      expect(saved?.completedAt).toBe('2026-12-09T14:30:00.000Z');
      expect(saved?.fullName).toBe('[deleted]');
      expect(saved?.identifier).toBe('0300***321');

      // Advance clock and run a second time: MUST be a pure no-op
      fake.advanceClockMs(60_000);
      const second = await fetch(`${base}/api/admin/account-deletions/req_42/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(second.status).toBe(200);
      const secondBody = await second.json();
      expect(secondBody).toMatchObject({
        success: true,
        id: 'req_42',
        status: 'done',
        alreadyDone: true,
        completedAt: '2026-12-09T14:30:00.000Z',
      });
    });

    // Confirm side effects happened strictly once
    expect(fake.deletedUids).toEqual(['uid_fatima']);
    expect(fake.fsDeleteCalls).toHaveLength(1);
    expect(fake.sbDeleteCalls).toHaveLength(1);
    expect(fake.auditLogs).toHaveLength(1);
  });

  it('rejects bad IDs with 400 and unknown requests with 404, and builds Pakistan phone variants cleanly', async () => {
    const fake = createFakeDeletionDeps([], {});
    const app = express();
    app.use('/api/admin/account-deletions', createAccountDeletionAdminRouter({ requireAdmin: fakeRequireAdmin, deps: fake.deps }));

    await withServer(app, async (base) => {
      const badId = await fetch(`${base}/api/admin/account-deletions/bad$id/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token' },
      });
      expect(badId.status).toBe(400);

      const missing = await fetch(`${base}/api/admin/account-deletions/nonexistent_req/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token' },
      });
      expect(missing.status).toBe(404);
    });

    const variants = buildPhoneVariants('0300-1234567');
    expect(variants.normalizedPk).toBe('923001234567');
    expect(variants.e164).toBe('+923001234567');
    expect(variants.variants).toEqual(
      expect.arrayContaining(['0300-1234567', '03001234567', '923001234567', '+923001234567'])
    );
  });
});

describe('T-03 safety: a failed run can be repeated', () => {
  it('keeps the Auth user until Firestore and Supabase are done, so the retry still finds the uid', async () => {
    const fake = createFakeDeletionDeps(
      [{ id: 'req_7', fullName: 'Sara', identifier: 'sara@example.com', status: 'pending' }],
      { 'sara@example.com': 'uid_sara' }
    );
    let failSupabaseOnce = true;
    const realSb = fake.deps.supabase.deleteMatchingRows;
    fake.deps.supabase.deleteMatchingRows = async (p) => {
      if (failSupabaseOnce) {
        failSupabaseOnce = false;
        throw new Error('supabase down');
      }
      return realSb(p);
    };
    const app = express();
    app.use('/api/admin/account-deletions', createAccountDeletionAdminRouter({ requireAdmin: fakeRequireAdmin, deps: fake.deps }));
    const run = (base: string) =>
      fetch(`${base}/api/admin/account-deletions/req_7/execute`, {
        method: 'POST',
        headers: { Authorization: 'Bearer valid-admin-token', 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownershipVerified: true }),
      });
    await withServer(app, async (base) => {
      expect((await run(base)).status).toBe(500);
      expect(fake.deletedUids).toEqual([]); // Auth user still there
      const retry = await run(base);
      expect(retry.status).toBe(200);
    });
    expect(fake.deletedUids).toEqual(['uid_sara']);
    expect(fake.fsDeleteCalls.map((c) => c.uid)).toEqual(['uid_sara', 'uid_sara']);
    expect(fake.requests.get('req_7')?.status).toBe('done');
  });
});
