// @vitest-environment node
// Owner's choice 2026-12-05 ("loose"): Honeycomb Top 6 keeps sample entries, but they carry
// no fee, no live status and no phone number (PROMPT 0 rule 5).
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import express, { type RequestHandler } from 'express';
import { buildSampleTop6, HONEYCOMB_36_NODES, HONEYCOMB_SPECIALTIES } from '../data/honeycombNodes';
import { mountHoneycomb } from '../../server/honeycomb/mountHoneycomb';
import type { ServerContext } from '../../server/serverContext';

describe('buildSampleTop6: samples carry no invented facts', () => {
  it('has no fee, status or phone on any sample, for every node and specialty', () => {
    for (const node of HONEYCOMB_36_NODES) {
      for (const spec of HONEYCOMB_SPECIALTIES) {
        const { specialists, facilities } = buildSampleTop6(node.node_id, spec.id);
        expect(specialists).toHaveLength(6);
        expect(facilities).toHaveLength(6);
        for (const e of [...specialists, ...facilities]) {
          expect(e.is_sample).toBe(true);
          expect(e.is_verified).toBe(false);
          expect(e.fee_pkr).toBeNull();
          expect(e.fee_tier_color).toBeNull();
          expect(e.live_status_color).toBeNull();
          expect(e.contact_whatsapp).toBe('');
          expect(e.name).toMatch(/Sample/);
        }
      }
    }
  });

  it('source guard: no made-up phone numbers or fee lists come back', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../data/honeycombNodes.ts'), 'utf8');
    expect(src).not.toMatch(/9230000|specFees|facFees|specStatuses|facStatuses/);
  });
});

describe('GET /api/top6 in sample mode', () => {
  it('returns samples without fee, status or phone', async () => {
    for (const k of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SERVICE_KEY']) delete process.env[k];
    const app = express();
    app.use(express.json());
    const noop: RequestHandler = (_q, _s, n) => n();
    mountHoneycomb(app, { apiLimiter: noop } as unknown as ServerContext);
    const server = app.listen(0);
    try {
      const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/top6/1/Cardiology`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.mode).toBe('sample');
      for (const e of [...body.top_6_specialists, ...body.top_6_facilities]) {
        expect(e.fee_pkr).toBeNull();
        expect(e.live_status_color).toBeNull();
        expect(e.contact_whatsapp).toBe('');
      }
    } finally {
      server.close();
    }
  });
});
