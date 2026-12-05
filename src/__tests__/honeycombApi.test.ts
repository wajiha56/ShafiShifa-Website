// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import express, { type RequestHandler } from 'express';
import type { AddressInfo } from 'node:net';
import { mountHoneycomb } from '../../server/honeycomb/mountHoneycomb';
import type { ServerContext } from '../../server/serverContext';

function createTestApp() {
  const app = express();
  app.use(express.json());
  const noopLimiter: RequestHandler = (_req, _res, next) => next();
  const ctx = {
    apiLimiter: noopLimiter,
  } as unknown as ServerContext;
  mountHoneycomb(app, ctx);
  return app;
}

async function withServer<T>(
  app: express.Express,
  fn: (baseUrl: string) => Promise<T>
): Promise<T> {
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe('Honeycomb Hub Express API routes', () => {
  const originalCronSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SERVICE_KEY;
    process.env.CRON_SECRET = 'test-honeycomb-cron-secret-2026';
  });

  afterEach(() => {
    if (originalCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalCronSecret;
  });

  it('GET /api/honeycomb/nodes returns all 36 Gujranwala Division nodes', async () => {
    const app = createTestApp();
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/api/honeycomb/nodes`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.total_nodes).toBe(36);
      expect(body.nodes).toHaveLength(36);
      expect(body.mode).toBe('sample');
    });
  });

  it('GET /api/top6/:nodeId/:specialty enforces strict Top 6 limits and validates nodeId', async () => {
    const app = createTestApp();
    await withServer(app, async (base) => {
      const okRes = await fetch(`${base}/api/top6/1/Cardiology`);
      expect(okRes.status).toBe(200);
      const body = await okRes.json();
      expect(body.node_id).toBe(1);
      expect(body.top_6_specialists).toHaveLength(6);
      expect(body.top_6_facilities).toHaveLength(6);

      const badRes = await fetch(`${base}/api/top6/99/Cardiology`);
      expect(badRes.status).toBe(400);
    });
  });

  it('POST /api/home-shifa validates inputs and creates a Home Shifa dispatch booking', async () => {
    const app = createTestApp();
    await withServer(app, async (base) => {
      const badRes = await fetch(`${base}/api/home-shifa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ node_id: 1, service_type: 'Home Nursing' }),
      });
      expect(badRes.status).toBe(400);

      const okRes = await fetch(`${base}/api/home-shifa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          node_id: 5,
          patient_phone: '0300-1234567',
          service_type: 'Lab Sample Collection',
          preferred_slot: 'Today 5:00 PM',
          triage_urgency: 'Routine',
        }),
      });
      // No database configured in tests: the booking cannot be saved, so it must say so (503),
      // never hand out a "sample" ticket for a visit nobody knows about.
      expect(okRes.status).toBe(503);
      const body = await okRes.json();
      expect(body.error).toMatch(/not saved/i);
      expect(body.booking).toBeUndefined();
    });
  });

  it('POST /api/onboarding validates category and never issues an unsaved confirmation', async () => {
    const app = createTestApp();
    await withServer(app, async (base) => {
      const badRes = await fetch(`${base}/api/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_category: 'Unknown_Category',
          node_id: 2,
          entity_name: 'Test',
          contact_whatsapp: '03001112222',
        }),
      });
      expect(badRes.status).toBe(400);

      const okRes = await fetch(`${base}/api/onboarding`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          onboarding_category: 'Pharmacy_HBCS',
          node_id: 2,
          entity_name: 'Model Town Cold-Chain Pharmacy',
          contact_whatsapp: '0300-7654321',
          license_or_council_id: 'DRAP-GRW-4421',
          cold_chain_available: true,
          hbcs_sync_ready: true,
        }),
      });
      // No database in the test app: the sign-up is NOT saved, so no confirmation ID is issued.
      expect(okRes.status).toBe(503);
      const body = await okRes.json();
      expect(body.error).toMatch(/not saved/);
      expect(body.record).toBeUndefined();
    });
  });

  it('protects 8:30 AM and 9:00 AM daily status cron endpoints with constant-time CRON_SECRET', async () => {
    const app = createTestApp();
    await withServer(app, async (base) => {
      const unauth1 = await fetch(`${base}/api/cron/830am-checkin`, { method: 'POST' });
      expect(unauth1.status).toBe(401);

      const unauth2 = await fetch(`${base}/api/cron/9am-downgrade`, {
        method: 'POST',
        headers: { Authorization: 'Bearer wrong-secret' },
      });
      expect(unauth2.status).toBe(401);

      const auth1 = await fetch(`${base}/api/cron/830am-checkin`, {
        method: 'POST',
        headers: { Authorization: 'Bearer test-honeycomb-cron-secret-2026' },
      });
      // Passes CRON_SECRET auth (not 401) and honestly reports 503 when Supabase/Meta env vars are unset
      expect(auth1.status).toBe(503);

      const auth2 = await fetch(`${base}/api/cron/9am-downgrade`, {
        method: 'POST',
        headers: { 'x-cron-secret': 'test-honeycomb-cron-secret-2026' },
      });
      expect(auth2.status).toBe(503);
    });
  });
});
