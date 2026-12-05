// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import express from 'express';
import { cnicToken, mountDemoApiV1 } from '../../server/demo/mountDemoApiV1';

const ROOT = path.resolve(__dirname, '../..');
const saved = { ...process.env };
afterEach(() => { process.env = { ...saved }; });

async function demoApp(salt: string | undefined, fn: (base: string) => Promise<void>) {
  process.env.ENABLE_DEMO_ROUTES = 'true';
  if (salt === undefined) delete process.env.DEMO_ANON_SALT;
  else process.env.DEMO_ANON_SALT = salt;
  const app = express();
  app.use(express.json());
  mountDemoApiV1(app, {} as never);
  const server = app.listen(0);
  try { await fn(`http://127.0.0.1:${(server.address() as AddressInfo).port}`); } finally { server.close(); }
}
const post = (url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

describe('cnicToken', () => {
  it('is one-way: the CNIC digits never appear and base64 does not decode back to them', () => {
    const t = cnicToken('34101-1234567-1', 'secret')!;
    expect(t).toMatch(/^ZK-CNIC-[0-9A-F]{24}$/);
    expect(t).not.toContain('3410112345671');
    expect(Buffer.from(t.slice(8), 'base64').toString()).not.toContain('34101');
  });
  it('is stable for one secret and different across secrets', () => {
    expect(cnicToken('3410112345671', 'a')).toBe(cnicToken('34101-1234567-1', 'a'));
    expect(cnicToken('3410112345671', 'a')).not.toBe(cnicToken('3410112345671', 'b'));
  });
  it('returns null without a secret or without 13 digits (no padding a short number)', () => {
    expect(cnicToken('3410112345671', '')).toBeNull();
    expect(cnicToken('12345', 'secret')).toBeNull();
  });
});

describe('demo /api/v1 routes do not diagnose or invent (PROMPT 0 rules 5 and 9)', () => {
  it('anonymize returns no urgency, no scores and no invented defaults', async () => {
    await demoApp('secret', async (base) => {
      const res = await post(`${base}/api/v1/privacy/anonymize`, { cnic: '3410112345671', diagnosis_text: 'chest pain' });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).not.toHaveProperty('triage_urgency');
      expect(body).not.toHaveProperty('health_10d_scores');
      expect(body.age_bin).toBeNull();
      expect(body.gender).toBeNull();
      expect(body.union_council).toBeNull();
      expect(JSON.stringify(body)).not.toMatch(/chest|3410112345671/);
    });
  });

  it('anonymize answers 503 without DEMO_ANON_SALT', async () => {
    await demoApp(undefined, async (base) => {
      expect((await post(`${base}/api/v1/privacy/anonymize`, { cnic: '3410112345671' })).status).toBe(503);
    });
  });

  it('credential-binding never claims a PMDC or PHC licence is verified', async () => {
    await demoApp('secret', async (base) => {
      for (const credential_type of ['pmdc', 'phcc', 'pharmacy']) {
        const body = await (await post(`${base}/api/v1/auth/credential-binding`, { credential_type, identifier: '12345-P' })).json();
        expect(body.verified).toBe(false);
        expect(body.status).toBe('not_checked');
        expect(body).not.toHaveProperty('doctor_name');
      }
    });
  });

  it('source guard: no keyword triage, fixed health scores or symptom diagnosis in server code', () => {
    const files = ['server/demo/mountDemoApiV1.ts', 'server/geminiService.ts'];
    for (const f of files) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      expect(src, f).not.toMatch(/includes\('chest'\)|health_10d_scores|_salt_2026|verified: true/);
      expect(src, f).not.toMatch(/export async function analyzeSymptomsWithGemini/);
    }
  });
});
