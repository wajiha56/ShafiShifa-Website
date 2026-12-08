/** SS-4A: what happens after Approve, Reject, Retry and account deletion. No network calls. */
import type { AddressInfo } from 'node:net';
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSupabaseDeletionAdapter } from '../../server/admin/accountDeletionAdmin.ts';
import { createQueueAdminRouter, type QueueStores } from '../../server/admin/queueAdmin.ts';
import { toPublicProviderResponse } from '../../server/directory/publicProviderFields.ts';
import { buildBridgeBody, signBridgeBody } from '../../server/providers/publishProvider.ts';

const TOKEN = 'admin-secret-at-least-24-characters-long';
const env = { HONEYBEE_API_URL: 'https://honeybee.test/', GATEWAY_BRIDGE_SECRET: 's'.repeat(32) };
type Row = Record<string, any>;
const base = {
  verification_status: 'Pending_HBCS_Audit', source: 'whatsapp', consent_public_at: '2026-12-01T00:00:00Z', node_id: 2,
  contact_whatsapp: '923001234567', license_or_council_id: '12345-P', publish_state: 'not_sent',
};
const doctor = (x: Row = {}): Row => ({
  ...base, id: 'doc1', onboarding_category: 'Doctor', entity_name: 'Dr A',
  details: { gender: 'female', department_slug: 'cardiology', clinic_name: 'City Care', address: 'Main Road', contact_person: 'Bilal' }, ...x,
});
const lab = (x: Row = {}): Row => ({
  ...base, id: 'lab1', onboarding_category: 'Lab', entity_name: 'City Lab',
  details: { address: 'Main Road', contact_person: 'Bilal', tests_offered: 'CBC', home_sample_collection: null }, ...x,
});

const servers: { close(): unknown }[] = [];
afterEach(() => {
  servers.splice(0).forEach((s) => s.close());
  vi.restoreAllMocks();
});

async function setup(row: Row, answer: () => Promise<Response> = async () => Response.json({ trackingId: 'HB-1' }, { status: 201 })) {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const docs = new Map<string, Row>();
  const honeybee = vi.fn(answer);
  const sendDecision = vi.fn(async (_to: string, _params: string[]) => ({ sent: true }));
  const publish = {
    env,
    fetchImpl: honeybee as unknown as typeof fetch,
    savePublish: vi.fn(async (_id: string, patch: Row) => row.verification_status === 'Approved' && !!Object.assign(row, patch)),
    putPublicDoc: vi.fn(async (c: string, id: string, d: Row) => void docs.set(`${c}/${id}`, d)),
    deletePublicDoc: vi.fn(async (c: string, id: string) => void docs.delete(`${c}/${id}`)),
  };
  const updateProviderReview = vi.fn(async (_id: string, from: string, patch: Row) => row.verification_status === from && !!Object.assign(row, patch));
  const stores = { getProvider: async () => ({ ...row }), listProviders: async () => [row], updateProviderReview, publish, sendDecision } as unknown as QueueStores;
  const app = express();
  app.use('/q', createQueueAdminRouter({ adminSecret: TOKEN, stores, now: () => new Date('2026-12-08T12:00:00Z') }));
  const server = app.listen(0);
  servers.push(server);
  const call = async (path: string, body: Row = {}) => {
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/q/providers/${row.id}/${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-token': TOKEN }, body: JSON.stringify(body),
    });
    return { status: res.status, body: (await res.json()) as Row };
  };
  const approve = (register = row.onboarding_category === 'Lab' ? 'PHC' : 'PMDC') =>
    call('review', { action: 'approve', seenStatus: row.verification_status, checkedRegister: register, checkedAt: '2026-12-08' });
  const reject = () => call('review', { action: 'reject', seenStatus: row.verification_status, note: 'secret note' });
  return { row, docs, honeybee, sendDecision, publish, updateProviderReview, call, approve, reject };
}

describe('doctor bridge', () => {
  it('signs `${timestamp}.${rawBody}` (fixed example, shared with HB-1)', () => {
    expect(signBridgeBody('{"version":1}', '1765180800', 's'.repeat(32))).toBe('529ce74ce36009a92590dc183dc5513c7e789ecae2e45f65c27a892707c31f73');
  });

  it('sends the contract body and saves the tracking id; blanks stay null', async () => {
    const t = await setup(doctor());
    expect((await t.approve()).body.publish).toMatchObject({ state: 'sent_to_honeybee', trackingId: 'HB-1' });
    const [url, init] = t.honeybee.mock.calls[0] as unknown as [string, any];
    expect(url).toBe('https://honeybee.test/api/gateway/bridge/applications');
    expect(init.headers['x-bridge-signature']).toBe(signBridgeBody(init.body, init.headers['x-bridge-timestamp'], env.GATEWAY_BRIDGE_SECRET));
    expect(JSON.parse(init.body)).toMatchObject({
      version: 1, queueId: 'doc1', phone: '03001234567', gender: 'female', feePkr: null, experienceYears: null, checkedRegister: 'PMDC', publishConsent: true,
    });
    expect(init.body).not.toContain('Bilal');
    expect(t.row).toMatchObject({ verification_status: 'Approved', publish_state: 'sent_to_honeybee', honeybee_tracking_id: 'HB-1' });
  });

  it('409 is not an error', async () => {
    const t = await setup(doctor(), async () => Response.json({ trackingId: 'HB-0' }, { status: 409 }));
    expect((await t.approve()).body.publish).toEqual({ state: 'sent_to_honeybee', trackingId: 'HB-0', message: 'This doctor already applied at Honeybee.' });
  });

  it('a failed send keeps Approved, hides phones in the error, and Retry works once', async () => {
    let up = false;
    const t = await setup(doctor(), async () => (up ? Response.json({ trackingId: 'HB-2' }) : Response.json({ error: 'bad 03001234567' }, { status: 400 })));
    expect((await t.call('publish')).status).toBe(409); // not approved yet
    const r = await t.approve();
    expect(r).toMatchObject({ status: 200, body: { publish: { state: 'failed', message: 'Honeybee answered 400: bad ***' } } });
    expect(t.row.verification_status).toBe('Approved');
    up = true;
    expect((await t.call('publish')).body.publish.state).toBe('sent_to_honeybee');
    expect((await t.call('publish')).status).toBe(409);
  });

  it('never guesses a gender, and never sends without consent or from the website form', async () => {
    const noGender = await setup(doctor({ details: { ...doctor().details, gender: null } }));
    expect((await noGender.approve()).body.publish).toMatchObject({ state: 'failed', message: 'Missing: gender' });
    for (const x of [{ source: 'web' }, { consent_public_at: null }]) {
      const t = await setup(doctor(x));
      expect((await t.approve()).body.publish.state).toBe('not_sent');
      expect(t.honeybee).not.toHaveBeenCalled();
    }
    expect(noGender.honeybee).not.toHaveBeenCalled();
    expect(buildBridgeBody(doctor()).missing).toEqual(['checkedRegister', 'checkedAt']);
  });

  it('rejecting a doctor already sent tells the admin to revoke at Honeybee', async () => {
    const t = await setup(doctor());
    await t.approve();
    expect((await t.reject()).body.publish.message).toBe('Also revoke in the Honeybee review console (HB-1).');
  });

  it('the same licence approved twice is refused clearly', async () => {
    const t = await setup(doctor());
    t.updateProviderReview.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: '23505' }));
    expect(await t.approve()).toMatchObject({ status: 409, body: { error: 'Another approved application already has this licence.' } });
    expect(t.honeybee).not.toHaveBeenCalled();
  });
});

describe('lab and pharmacy listing', () => {
  it('lists only what the lab gave, with no phone or contact person; reject removes it', async () => {
    const t = await setup(lab());
    await t.approve();
    const doc = t.docs.get('labs_public/wa-lab1')!;
    expect(JSON.stringify(doc)).not.toMatch(/3001234567|Bilal|verified/i);
    expect(toPublicProviderResponse({ id: 'wa-lab1', ...doc })).toMatchObject({
      fullName: 'City Lab', role: 'lab', testsOffered: 'CBC', homeSampleCollection: null, whatsappPhone: null, licenceCheckedRegister: 'PHC', isDemo: false,
    });
    expect((await t.reject()).status).toBe(200);
    expect(t.docs.size).toBe(0);
  });

  it('if the document cannot be removed, it stays Approved', async () => {
    const t = await setup(lab());
    await t.approve();
    t.publish.deletePublicDoc.mockRejectedValueOnce(new Error('down'));
    expect((await t.reject()).status).toBe(502);
    expect(t.row.verification_status).toBe('Approved');
  });

  it('rejected while publishing, or the SQL not run: nothing stays public', async () => {
    const raced = await setup(lab());
    raced.publish.savePublish.mockResolvedValueOnce(false);
    expect((await raced.approve()).body.publish.state).toBe('failed');
    expect(raced.docs.size).toBe(0);
    const noSql = await setup(lab());
    noSql.publish.savePublish.mockRejectedValueOnce(new Error('column does not exist'));
    expect((await noSql.approve()).body.publish.message).toContain('20261214_provider_publish.sql');
    expect(noSql.docs.size).toBe(0);
  });

  it('account deletion removes the listing before the rows, and returns the Honeybee id', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const order: string[] = [];
    const sb = createClient('http://db.test', 'key', {
      global: {
        fetch: (async (u: any, init: any) => {
          const queue = String(u).includes('hbcs_onboarding_queue');
          if (queue) order.push(init.method);
          return Response.json(queue && init.method === 'GET' ? [lab(), doctor({ honeybee_tracking_id: 'HB-1' })] : []);
        }) as any,
      },
    });
    const adapter = createSupabaseDeletionAdapter(sb, async (c, id) => void order.push(`${c}/${id}`));
    const r = await adapter.deleteMatchingRows({ uid: null, email: null, phoneVariants: ['923001234567'], normalizedPkPhone: null });
    expect(order).toEqual(['GET', 'labs_public/wa-lab1', 'DELETE']);
    expect(r.honeybeeTrackingIds).toEqual(['HB-1']);
  });
});

it('the decision message holds only the decision, never the note, and a failed send changes nothing', async () => {
  const t = await setup(lab());
  t.sendDecision.mockRejectedValueOnce(new Error('down'));
  expect(await t.reject()).toMatchObject({ status: 200, body: { status: 'Rejected', whatsapp: { sent: false } } });
  expect(t.sendDecision).toHaveBeenCalledWith('923001234567', ['not approved', 'منظور نہیں ہوئی']);
});
