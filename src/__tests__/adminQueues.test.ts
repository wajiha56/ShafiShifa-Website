// @vitest-environment node
// Admin queues for ShafiPharm orders and Home Shifa bookings (/api/admin/queues, page /admin/queues).
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import {
  canMoveBooking,
  canMoveOrder,
  createQueueAdminRouter,
  maskPhone,
  statusMessage,
  whatsappRecipient,
  type QueueStores,
} from '../../server/admin/queueAdmin';
import { createHomeShifaBooking } from '../lib/supabaseClient';

const SECRET = 'test-admin-secret-at-least-24-chars';
type Row = Record<string, unknown>;

function fakeStores(seed: { orders?: Row[]; bookings?: Row[] } = {}) {
  const orders = new Map((seed.orders ?? []).map((o) => [String(o.id), { ...o }]));
  const bookings = new Map((seed.bookings ?? []).map((b) => [String(b.id), { ...b }]));
  const sent: Array<{ to: string; text: string }> = [];
  const stores: QueueStores = {
    listOrders: async () => [...orders.values()],
    getOrder: async (id) => orders.get(id) ?? null,
    updateOrder: async (id, patch) => void orders.set(id, { ...orders.get(id), ...patch }),
    listBookings: async () => [...bookings.values()],
    getBooking: async (id) => bookings.get(id) ?? null,
    updateBooking: async (id, patch) => void bookings.set(id, { ...bookings.get(id), ...patch }),
    sendWhatsApp: async (to, text) => {
      sent.push({ to, text });
      return { sent: true };
    },
  };
  return { stores, orders, bookings, sent };
}

async function withApp(stores: QueueStores | null, fn: (call: (path: string, init?: RequestInit) => Promise<{ status: number; body: any }>) => Promise<void>, secret = SECRET) {
  const app = express();
  app.use('/api/admin/queues', createQueueAdminRouter({ adminSecret: secret, stores }));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin/queues`;
  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(base + path, {
      ...init,
      headers: { 'Content-Type': 'application/json', 'x-admin-token': SECRET, ...(init.headers ?? {}) },
    });
    return { status: res.status, body: await res.json() };
  };
  try { await fn(call); } finally { server.close(); }
}
const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });

describe('status rules', () => {
  it('orders move pending → confirmed → out_for_delivery → delivered, or to cancelled before delivery', () => {
    expect(canMoveOrder('pending', 'confirmed')).toBe(true);
    expect(canMoveOrder('submitted', 'confirmed')).toBe(true); // older orders
    expect(canMoveOrder('confirmed', 'out_for_delivery')).toBe(true);
    expect(canMoveOrder('out_for_delivery', 'delivered')).toBe(true);
    expect(canMoveOrder('pending', 'delivered')).toBe(false);
    expect(canMoveOrder('delivered', 'cancelled')).toBe(false);
    expect(canMoveOrder('cancelled', 'confirmed')).toBe(false);
  });
  it('bookings move Pending_Dispatch → Confirmed → Visited, or to Cancelled', () => {
    expect(canMoveBooking('Pending_Dispatch', 'Confirmed')).toBe(true);
    expect(canMoveBooking('Confirmed', 'Visited')).toBe(true);
    expect(canMoveBooking('Pending_Dispatch', 'Visited')).toBe(false);
    expect(canMoveBooking('Visited', 'Cancelled')).toBe(false);
  });
});

describe('helpers', () => {
  it('turns Pakistani numbers into WhatsApp form and rejects the rest', () => {
    expect(whatsappRecipient('0300-1234567')).toBe('923001234567');
    expect(whatsappRecipient('+92 300 1234567')).toBe('923001234567');
    expect(whatsappRecipient('12345')).toBeNull();
    expect(whatsappRecipient(undefined)).toBeNull();
  });
  it('masks phones for alerts', () => {
    expect(maskPhone('03001234567')).toBe('0300***567');
    expect(maskPhone('')).toBe('');
  });
  it('writes status messages in English and Urdu with 1122, and none for the first status', () => {
    const m = statusMessage('order', 'confirmed', 'ORD-1')!;
    expect(m).toMatch(/ORD-1/);
    expect(m).toMatch(/شافی شفا/);
    expect(m).toMatch(/1122/);
    expect(statusMessage('order', 'pending', 'x')).toBeNull();
    expect(statusMessage('booking', 'Pending_Dispatch', 'x')).toBeNull();
  });
});

describe('/api/admin/queues', () => {
  it('refuses a wrong token and answers 503 when the secret is too short', async () => {
    const { stores } = fakeStores();
    await withApp(stores, async (call) => {
      expect((await call('/orders', { headers: { 'x-admin-token': 'nope' } })).status).toBe(401);
    });
    await withApp(stores, async (call) => {
      expect((await call('/orders')).status).toBe(503);
    }, 'short');
  });

  it('answers 503 when the databases are not connected', async () => {
    await withApp(null, async (call) => {
      expect((await call('/orders')).status).toBe(503);
    });
  });

  it('lists orders and filters by status', async () => {
    const { stores } = fakeStores({
      orders: [
        { id: 'o1', orderId: 'ORD-1', status: 'pending', contactPhone: '03001234567', totalAmount: 900, items: [{ id: 'x', quantity: 2 }] },
        { id: 'o2', orderId: 'ORD-2', status: 'delivered' },
      ],
    });
    await withApp(stores, async (call) => {
      const all = await call('/orders');
      expect(all.body.orders).toHaveLength(2);
      const pending = await call('/orders?status=pending');
      expect(pending.body.orders.map((o: any) => o.id)).toEqual(['o1']);
      expect(pending.body.orders[0].nextStatuses).toEqual(['confirmed', 'cancelled']);
    });
  });

  it('moves an order forward and messages the customer on WhatsApp', async () => {
    const f = fakeStores({ orders: [{ id: 'o1', orderId: 'ORD-1', status: 'pending', contactPhone: '0300-1234567' }] });
    await withApp(f.stores, async (call) => {
      const r = await call('/orders/o1/status', post({ status: 'confirmed' }));
      expect(r.status).toBe(200);
      expect(r.body.whatsapp.sent).toBe(true);
      expect(f.orders.get('o1')?.status).toBe('confirmed');
      expect(f.sent[0].to).toBe('923001234567');
      expect(f.sent[0].text).toMatch(/confirmed/);
    });
  });

  it('refuses a skipped step (409) and leaves the order unchanged', async () => {
    const f = fakeStores({ orders: [{ id: 'o1', status: 'pending' }] });
    await withApp(f.stores, async (call) => {
      const r = await call('/orders/o1/status', post({ status: 'delivered' }));
      expect(r.status).toBe(409);
      expect(r.body.allowed).toEqual(['confirmed', 'cancelled']);
      expect(f.orders.get('o1')?.status).toBe('pending');
    });
  });

  it('still changes the status when WhatsApp fails, and reports it', async () => {
    const f = fakeStores({ bookings: [{ id: 'b1', status: 'Pending_Dispatch', patient_phone: '03001234567' }] });
    f.stores.sendWhatsApp = async () => ({ sent: false, reason: 'whatsapp_not_configured' });
    await withApp(f.stores, async (call) => {
      const r = await call('/home-shifa/b1/status', post({ status: 'Confirmed' }));
      expect(r.status).toBe(200);
      expect(r.body.whatsapp).toEqual({ sent: false, reason: 'whatsapp_not_configured' });
      expect(f.bookings.get('b1')?.status).toBe('Confirmed');
    });
  });

  it('lists Home Shifa bookings with the urgency the patient chose', async () => {
    const f = fakeStores({ bookings: [{ id: 'b1', status: 'Pending_Dispatch', node_id: 2, triage_urgency: 'Routine', patient_phone: '0300' }] });
    await withApp(f.stores, async (call) => {
      const r = await call('/home-shifa');
      expect(r.body.bookings[0]).toMatchObject({ id: 'b1', nodeId: 2, urgencyChosenByPatient: 'Routine' });
    });
  });

  it('404 for unknown ids, 400 for bad ids', async () => {
    const { stores } = fakeStores();
    await withApp(stores, async (call) => {
      expect((await call('/orders/missing/status', post({ status: 'confirmed' }))).status).toBe(404);
      expect((await call('/orders/bad%20id/status', post({ status: 'confirmed' }))).status).toBe(400);
    });
  });
});

describe('createHomeShifaBooking: a ticket only for a saved booking', () => {
  afterEach(() => vi.unstubAllGlobals());
  const input = { node_id: 2, patient_phone: '03001234567', service_type: 'Nursing', preferred_slot: 'Morning', triage_urgency: 'Routine' };

  it('returns a ticket when the server saved the booking', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ mode: 'live', booking: [{ id: 'abc', status: 'Pending_Dispatch' }] }), { status: 201 })));
    const t = await createHomeShifaBooking(input);
    expect(t.id).toBe('abc');
    expect(t.mode).toBe('live');
  });

  it('throws (no fake ticket) when the server cannot save and there is no direct database', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'not saved' }), { status: 503 })));
    await expect(createHomeShifaBooking(input)).rejects.toThrow(/not saved/i);
  });

  it('throws when offline and there is no direct database', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(createHomeShifaBooking(input)).rejects.toThrow(/not saved/i);
  });

  it('refuses coming-later nodes before calling anything', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    await expect(createHomeShifaBooking({ ...input, node_id: 25 })).rejects.toThrow(/coming later|pilot/i);
    expect(f).not.toHaveBeenCalled();
  });
});
