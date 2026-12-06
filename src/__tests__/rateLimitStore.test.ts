// @vitest-environment node
// T-11: Shared Supabase Postgres store for express-rate-limit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import express from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import {
  createSupabaseRateLimitStore,
  hashRateLimitKey,
  type RateLimitDbAdapter,
} from '../../server/security/supabaseRateLimitStore';
import { createAccountDeletionRouter } from '../../server/site/accountDeletion';

interface StoredRow {
  key: string;
  windowStart: string;
  count: number;
}

function createFakeRateLimitDb() {
  const rows = new Map<string, StoredRow>();
  let cleanupCalls = 0;

  const adapter: RateLimitDbAdapter = {
    async increment(hashedKey: string, windowStartIso: string): Promise<number> {
      const id = `${hashedKey}|${windowStartIso}`;
      const existing = rows.get(id);
      if (existing) {
        existing.count += 1;
        return existing.count;
      }
      rows.set(id, { key: hashedKey, windowStart: windowStartIso, count: 1 });
      return 1;
    },
    async decrement(hashedKey: string, windowStartIso: string): Promise<void> {
      const id = `${hashedKey}|${windowStartIso}`;
      const existing = rows.get(id);
      if (existing && existing.count > 0) {
        existing.count -= 1;
      }
    },
    async resetKey(hashedKey: string, windowStartIso: string): Promise<void> {
      rows.delete(`${hashedKey}|${windowStartIso}`);
    },
    async deleteOlderThan(cutoffIso: string): Promise<void> {
      cleanupCalls += 1;
      for (const [id, row] of rows.entries()) {
        if (row.windowStart < cutoffIso) {
          rows.delete(id);
        }
      }
    },
  };

  return {
    adapter,
    rows,
    getCleanupCalls: () => cleanupCalls,
    seed(key: string, windowStart: string, count: number) {
      rows.set(`${key}|${windowStart}`, { key, windowStart, count });
    },
  };
}

async function withServer<T>(app: express.Express, fn: (baseUrl: string) => Promise<T>): Promise<T> {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe('T-11: Supabase Postgres rate-limit store', () => {
  it('enforces a shared limit across two separate Express instances and stores only hashed keys', async () => {
    const fakeDb = createFakeRateLimitDb();
    const fixedNow = () => new Date('2026-12-09T10:05:00.000Z');
    const makeApp = () => {
      const app = express();
      app.set('trust proxy', 1);
      app.post(
        '/api/test-form',
        rateLimit({
          windowMs: 15 * 60_000,
          max: 3,
          store: createSupabaseRateLimitStore({
            prefix: 'test-form',
            adapter: fakeDb.adapter,
            salt: 'unit-test-salt-1234',
            now: fixedNow,
          }),
          keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : 'fallback'),
          standardHeaders: true,
          legacyHeaders: false,
        }),
        (_req, res) => res.status(200).json({ ok: true })
      );
      return app;
    };

    const appA = makeApp();
    const appB = makeApp();
    const clientIp = '203.0.113.42';

    await withServer(appA, async (urlA) => {
      await withServer(appB, async (urlB) => {
        const send = (url: string) =>
          fetch(`${url}/api/test-form`, {
            method: 'POST',
            headers: { 'x-forwarded-for': clientIp },
          });

        // 2 hits on instance A + 1 hit on instance B = 3 allowed
        expect((await send(urlA)).status).toBe(200);
        expect((await send(urlA)).status).toBe(200);
        expect((await send(urlB)).status).toBe(200);
        // 4th hit on either instance is blocked with 429
        expect((await send(urlB)).status).toBe(429);
        expect((await send(urlA)).status).toBe(429);
      });
    });

    // Stored keys are hashed and never contain the raw IP
    const storedKeys = Array.from(fakeDb.rows.values()).map((r) => r.key);
    expect(storedKeys).toHaveLength(1);
    expect(storedKeys[0]).toBe(hashRateLimitKey('test-form', clientIp, 'unit-test-salt-1234'));
    expect(storedKeys[0]).not.toContain(clientIp);
    expect(storedKeys[0]).not.toContain('127.0.0.1');
    expect(storedKeys[0]).toMatch(/^test-form:[0-9a-f]{64}$/);
  });

  it('falls back to in-memory counts and logs only one warning when Supabase is unconfigured or errors', async () => {
    const warnings: string[] = [];
    const failingAdapter: RateLimitDbAdapter = {
      async increment() {
        throw new Error('connection refused');
      },
      async deleteOlderThan() {
        throw new Error('connection refused');
      },
    };

    const app = express();
    app.post(
      '/api/fallback-test',
      rateLimit({
        windowMs: 60_000,
        max: 2,
        store: createSupabaseRateLimitStore({
          prefix: 'fallback-test',
          adapter: failingAdapter,
          warn: (msg) => warnings.push(msg),
        }),
        keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : 'fallback'),
        standardHeaders: true,
        legacyHeaders: false,
      }),
      (_req, res) => res.status(200).json({ ok: true })
    );

    await withServer(app, async (base) => {
      // Valid requests are never blocked by the DB error; in-memory limit still enforces max=2
      expect((await fetch(`${base}/api/fallback-test`, { method: 'POST' })).status).toBe(200);
      expect((await fetch(`${base}/api/fallback-test`, { method: 'POST' })).status).toBe(200);
      expect((await fetch(`${base}/api/fallback-test`, { method: 'POST' })).status).toBe(429);
    });

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('connection refused');

    // Also verify null adapter (unconfigured Supabase) warns once and works cleanly
    const nullWarnings: string[] = [];
    const nullStore = createSupabaseRateLimitStore({
      prefix: 'unconfigured-test',
      adapter: null,
      warn: (msg) => nullWarnings.push(msg),
    });
    const first = await nullStore.increment('203.0.113.7');
    const second = await nullStore.increment('203.0.113.7');
    expect(first.totalHits).toBe(1);
    expect(second.totalHits).toBe(2);
    expect(nullWarnings).toHaveLength(1);
  });

  it('deletes rows older than 1 day on write and throttles cleanup calls', async () => {
    const fakeDb = createFakeRateLimitDb();
    let nowMs = Date.parse('2026-12-09T12:00:00.000Z');
    const store = createSupabaseRateLimitStore({
      prefix: 'cleanup-test',
      adapter: fakeDb.adapter,
      now: () => new Date(nowMs),
      cleanupIntervalMs: 60 * 60_000,
    });

    // Seed one row > 24h old and one row 2h old
    fakeDb.seed('cleanup-test:old', '2026-12-08T11:00:00.000Z', 4);
    fakeDb.seed('cleanup-test:recent', '2026-12-09T10:00:00.000Z', 2);

    await store.increment('198.51.100.1');
    // Allow fire-and-forget cleanup promise to settle
    await new Promise((r) => setTimeout(r, 10));

    expect(fakeDb.getCleanupCalls()).toBe(1);
    const remainingKeys = Array.from(fakeDb.rows.values()).map((r) => r.key);
    expect(remainingKeys).not.toContain('cleanup-test:old');
    expect(remainingKeys).toContain('cleanup-test:recent');

    // Second hit 5 minutes later should NOT re-run cleanup (throttled to 1h)
    nowMs += 5 * 60_000;
    await store.increment('198.51.100.1');
    await new Promise((r) => setTimeout(r, 10));
    expect(fakeDb.getCleanupCalls()).toBe(1);

    // Hit after 61 minutes triggers cleanup again
    nowMs += 61 * 60_000;
    await store.increment('198.51.100.1');
    await new Promise((r) => setTimeout(r, 10));
    expect(fakeDb.getCleanupCalls()).toBe(2);
  });

  it('wires shared store into createAccountDeletionRouter across instances', async () => {
    const fakeDb = createFakeRateLimitDb();
    const fixedNow = () => new Date('2026-12-09T12:00:00.000Z');

    const makeDeletionApp = () => {
      const app = express();
      app.use(
        '/api/account-deletion',
        createAccountDeletionRouter({
          store: async () => {},
          max: 2,
          now: fixedNow,
          rateLimitStore: createSupabaseRateLimitStore({
            prefix: 'account-deletion',
            adapter: fakeDb.adapter,
            now: fixedNow,
          }),
        })
      );
      return app;
    };

    await withServer(makeDeletionApp(), async (urlA) => {
      await withServer(makeDeletionApp(), async (urlB) => {
        const post = (base: string) =>
          fetch(`${base}/api/account-deletion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName: 'Test Patient', identifier: '03001234567' }),
          });

        expect((await post(urlA)).status).toBe(201);
        expect((await post(urlB)).status).toBe(201);
        expect((await post(urlA)).status).toBe(429);
      });
    });
  });

  it('migration creates rate_limit_hits with RLS enabled, no public access, and window_start index', () => {
    const sql = readFileSync(
      join(__dirname, '../../supabase/migrations/20261209_rate_limit_hits.sql'),
      'utf8'
    );
    expect(sql).toMatch(/create table if not exists public\.rate_limit_hits/i);
    expect(sql).toMatch(/primary key \(key, window_start\)/i);
    expect(sql).toMatch(/enable row level security/i);
    expect(sql).toMatch(/revoke all on table public\.rate_limit_hits from public, anon, authenticated/i);
    expect(sql).toMatch(/create index if not exists \w+\s+on public\.rate_limit_hits \(window_start\)/i);
    expect(sql).toMatch(/create or replace function public\.increment_rate_limit_hit/i);
    expect(sql).toMatch(/set search_path = public/i);
  });
});

describe('T-11: slow database', () => {
  it('counts in memory when the database does not answer in time', async () => {
    const warnings: string[] = [];
    const store = createSupabaseRateLimitStore({
      prefix: 'slow-db',
      dbTimeoutMs: 20,
      warn: (m) => warnings.push(m),
      adapter: {
        increment: () => new Promise<number>(() => {}), // never answers
        deleteOlderThan: async () => {},
      },
    });
    const started = Date.now();
    const first = await store.increment('1.2.3.4');
    const second = await store.increment('1.2.3.4');
    expect(first.totalHits).toBe(1);
    expect(second.totalHits).toBe(2);
    expect(Date.now() - started).toBeLessThan(1000);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/timed out/);
  });
});
