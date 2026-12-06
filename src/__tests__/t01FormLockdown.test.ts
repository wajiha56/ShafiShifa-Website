// @vitest-environment node
// T-01: public forms no longer write to Firestore from the browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import express from 'express';
import {
  createAccountDeletionRouter,
  validateAccountDeletion,
  type AccountDeletionRecord,
  type AccountDeletionStore,
} from '../../server/site/accountDeletion';

const LOCKED = [
  'applications',
  'recruitment_applications',
  'doctor_triage_inquiries',
  'account_deletion_requests',
  'hospital_demo_requests',
  'website_visitors',
];

async function withApp(store: AccountDeletionStore | null, fn: (post: (body: unknown) => Promise<{ status: number; body: any }>) => Promise<void>, max = 5) {
  const app = express();
  app.use('/api/account-deletion', createAccountDeletionRouter({ store, max, now: () => new Date('2026-12-06T00:00:00Z') }));
  const server = app.listen(0);
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/account-deletion`;
  const post = async (body: unknown) => {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  try { await fn(post); } finally { server.close(); }
}

describe('firestore.rules', () => {
  const rules = readFileSync(join(__dirname, '../../firestore.rules'), 'utf8');
  it.each(LOCKED)('%s denies browser create', (name) => {
    const block = rules.slice(rules.indexOf(`match /${name}/{`));
    const body = block.slice(0, block.indexOf('}\n'));
    expect(body).toMatch(/allow create: if false;/);
    expect(body).not.toMatch(/allow create: if (?!false)/);
  });
});

describe('browser code', () => {
  it('App.tsx no longer writes account_deletion_requests directly', () => {
    const app = readFileSync(join(__dirname, '../App.tsx'), 'utf8');
    expect(app).not.toMatch(/addRecord\(\s*['"]account_deletion_requests/);
    expect(app).toContain("'/api/account-deletion'");
  });
});

describe('validateAccountDeletion', () => {
  it('accepts a normal request and trims it', () => {
    expect(validateAccountDeletion({ fullName: '  Ali  ', identifier: '0300 1234567', reason: '' })).toEqual({
      ok: true,
      value: { fullName: 'Ali', identifier: '0300 1234567' },
    });
  });
  it('rejects missing, too long and unknown fields', () => {
    expect(validateAccountDeletion({ identifier: 'x' }).ok).toBe(false);
    expect(validateAccountDeletion({ fullName: 'A', identifier: '' }).ok).toBe(false);
    expect(validateAccountDeletion({ fullName: 'a'.repeat(151), identifier: 'x' }).ok).toBe(false);
    expect(validateAccountDeletion({ fullName: 'A', identifier: 'x', reason: 'r'.repeat(1001) }).ok).toBe(false);
    expect(validateAccountDeletion({ fullName: 'A', identifier: 'x', status: 'done' }).ok).toBe(false);
    expect(validateAccountDeletion(['A']).ok).toBe(false);
  });
});

describe('POST /api/account-deletion', () => {
  it('saves a pending request with server-set fields', async () => {
    const saved: AccountDeletionRecord[] = [];
    await withApp(async (r) => void saved.push(r), async (post) => {
      const res = await post({ fullName: 'Test User', identifier: '0300', reason: 'no longer needed' });
      expect(res.status).toBe(201);
    });
    expect(saved).toEqual([
      {
        fullName: 'Test User',
        identifier: '0300',
        reason: 'no longer needed',
        status: 'pending',
        requestSource: 'web_form_unauthenticated',
        createdAt: '2026-12-06T00:00:00.000Z',
      },
    ]);
  });

  it('rejects bad input without saving', async () => {
    const saved: unknown[] = [];
    await withApp(async (r) => void saved.push(r), async (post) => {
      expect((await post({ fullName: '', identifier: '0300' })).status).toBe(400);
    });
    expect(saved).toHaveLength(0);
  });

  it('answers bots that fill the honeypot with 201 but saves nothing', async () => {
    const saved: unknown[] = [];
    await withApp(async (r) => void saved.push(r), async (post) => {
      expect((await post({ fullName: 'Bot', identifier: 'x', website: 'spam.example' })).status).toBe(201);
    });
    expect(saved).toHaveLength(0);
  });

  it('limits repeated requests', async () => {
    await withApp(async () => {}, async (post) => {
      expect((await post({ fullName: 'A', identifier: 'x' })).status).toBe(201);
      expect((await post({ fullName: 'A', identifier: 'x' })).status).toBe(201);
      expect((await post({ fullName: 'A', identifier: 'x' })).status).toBe(429);
    }, 2);
  });

  it('returns 503 when storage is missing or fails', async () => {
    await withApp(null, async (post) => {
      expect((await post({ fullName: 'A', identifier: 'x' })).status).toBe(503);
    });
    await withApp(async () => { throw new Error('down'); }, async (post) => {
      expect((await post({ fullName: 'A', identifier: 'x' })).status).toBe(503);
    });
  });
});
