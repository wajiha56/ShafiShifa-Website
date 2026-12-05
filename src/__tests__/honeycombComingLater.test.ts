// @vitest-environment node
// Owner's choice 2026-12-05 (middle way): Wazirabad nodes 25–30 stay in the hub, marked "coming later".
// No Top 6 and no Home Shifa bookings there; the AI helper still works (1122 safety).
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import express, { type RequestHandler } from 'express';
import { COMING_LATER_TEXT, HONEYCOMB_36_NODES, isNodeInPilot } from '../data/honeycombNodes';
import { mountHoneycomb } from '../../server/honeycomb/mountHoneycomb';
import type { ServerContext } from '../../server/serverContext';

describe('isNodeInPilot', () => {
  it('marks exactly the 6 Wazirabad nodes (25–30) as coming later and keeps all 36 in the hub', () => {
    expect(HONEYCOMB_36_NODES).toHaveLength(36);
    const later = HONEYCOMB_36_NODES.filter((n) => !isNodeInPilot(n.node_id)).map((n) => n.node_id);
    expect(later).toEqual([25, 26, 27, 28, 29, 30]);
    expect(HONEYCOMB_36_NODES.filter((n) => !isNodeInPilot(n.node_id)).every((n) => n.tehsil === 'Wazirabad')).toBe(true);
  });

  it('treats unknown node ids as not in the pilot', () => {
    expect(isNodeInPilot(0)).toBe(false);
    expect(isNodeInPilot(99)).toBe(false);
  });

  it('has the notice in English and Nastaliq Urdu, with 1122', () => {
    expect(COMING_LATER_TEXT.notice.en).toMatch(/1122/);
    expect(COMING_LATER_TEXT.notice.ur).toMatch(/1122/);
    expect(COMING_LATER_TEXT.notice.ur).not.toMatch(new RegExp('[\\u0900-\\u097F]')); // no Devanagari
  });
});

describe('server routes on coming-later nodes', () => {
  function app() {
    for (const k of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SERVICE_KEY']) delete process.env[k];
    const a = express();
    a.use(express.json());
    const noop: RequestHandler = (_q, _s, n) => n();
    mountHoneycomb(a, { apiLimiter: noop } as unknown as ServerContext);
    return a;
  }
  async function call(path: string, init?: RequestInit) {
    const server = app().listen(0);
    try {
      const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}${path}`, init);
      return { status: res.status, body: await res.json() };
    } finally {
      server.close();
    }
  }
  const book = (node_id: number) =>
    call('/api/home-shifa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ node_id, patient_phone: '03001234567', service_type: 'Nursing', preferred_slot: 'Morning' }),
    });

  it('GET /api/top6 returns no listings, not even samples, for node 25', async () => {
    const { status, body } = await call('/api/top6/25/Cardiology');
    expect(status).toBe(200);
    expect(body.mode).toBe('coming_later');
    expect(body.top_6_specialists).toEqual([]);
    expect(body.top_6_facilities).toEqual([]);
    expect(body.notice).toBe(COMING_LATER_TEXT.notice.en);
  });

  it('GET /api/top6 still works for a pilot node', async () => {
    const { body } = await call('/api/top6/2/Cardiology');
    expect(body.mode).not.toBe('coming_later');
    expect(body.top_6_specialists.length).toBeGreaterThan(0);
  });

  it('POST /api/home-shifa refuses node 30 with 409', async () => {
    const { status, body } = await book(30);
    expect(status).toBe(409);
    expect(body.error).toBe(COMING_LATER_TEXT.notice.en);
  });
});
