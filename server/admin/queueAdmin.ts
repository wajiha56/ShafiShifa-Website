import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';

/**
 * Admin queues for ShafiPharm orders (Firestore `orders`) and Home Shifa bookings (Supabase
 * `home_shifa_bookings`). Mounted at /api/admin/queues, behind the same admin token as the roster
 * admin (ROSTER_ADMIN_SECRET, header x-admin-token), with the same lock-out after repeated wrong tokens.
 *
 * Status changes send the customer a short WhatsApp message when WhatsApp is configured. That is
 * best effort: the result is reported back, and a failed message never blocks the status change.
 * No fees, commissions or payments are set here (PROMPT 0 rule 8); prices come only from the catalogue.
 */

type Row = Record<string, unknown>;

// ------------------------------------------------------------------ status rules
export const ORDER_STATUSES = ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const BOOKING_STATUSES = ['Pending_Dispatch', 'Confirmed', 'Visited', 'Cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const ORDER_NEXT: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const BOOKING_NEXT: Record<BookingStatus, BookingStatus[]> = {
  Pending_Dispatch: ['Confirmed', 'Cancelled'],
  Confirmed: ['Visited', 'Cancelled'],
  Visited: [],
  Cancelled: [],
};

/** Orders created before statuses were tracked may say 'submitted'; treat that as pending. */
function currentOrderStatus(raw: unknown): OrderStatus {
  const s = String(raw ?? 'pending');
  if (s === 'submitted') return 'pending';
  return (ORDER_STATUSES as readonly string[]).includes(s) ? (s as OrderStatus) : 'pending';
}

function currentBookingStatus(raw: unknown): BookingStatus {
  const s = String(raw ?? 'Pending_Dispatch');
  return (BOOKING_STATUSES as readonly string[]).includes(s) ? (s as BookingStatus) : 'Pending_Dispatch';
}

export function canMoveOrder(from: unknown, to: string): to is OrderStatus {
  return (ORDER_NEXT[currentOrderStatus(from)] as string[]).includes(to);
}

export function canMoveBooking(from: unknown, to: string): to is BookingStatus {
  return (BOOKING_NEXT[currentBookingStatus(from)] as string[]).includes(to);
}

// ------------------------------------------------------------------ messages
const ORDER_TEXT: Record<OrderStatus, { en: string; ur: string } | null> = {
  pending: null,
  confirmed: { en: 'your ShafiPharm order is confirmed.', ur: 'آپ کا شفا فارم آرڈر کنفرم ہو گیا ہے۔' },
  out_for_delivery: { en: 'your ShafiPharm order is on its way.', ur: 'آپ کا شفا فارم آرڈر روانہ ہو گیا ہے۔' },
  delivered: { en: 'your ShafiPharm order has been delivered.', ur: 'آپ کا شفا فارم آرڈر پہنچا دیا گیا ہے۔' },
  cancelled: { en: 'your ShafiPharm order was cancelled. Reply here if this is a mistake.', ur: 'آپ کا شفا فارم آرڈر منسوخ کر دیا گیا۔ غلطی ہو تو یہیں جواب دیں۔' },
};

const BOOKING_TEXT: Record<BookingStatus, { en: string; ur: string } | null> = {
  Pending_Dispatch: null,
  Confirmed: { en: 'your Home Shifa visit is confirmed. We will call before arriving.', ur: 'آپ کا ہوم شفا وزٹ کنفرم ہو گیا ہے۔ آنے سے پہلے کال کریں گے۔' },
  Visited: { en: 'thank you, your Home Shifa visit is marked as done.', ur: 'شکریہ، آپ کا ہوم شفا وزٹ مکمل درج کر لیا گیا ہے۔' },
  Cancelled: { en: 'your Home Shifa visit was cancelled. Reply here if this is a mistake.', ur: 'آپ کا ہوم شفا وزٹ منسوخ کر دیا گیا۔ غلطی ہو تو یہیں جواب دیں۔' },
};

/** Bilingual customer message, or null when this status sends nothing. Ref is the short order/booking id. */
export function statusMessage(kind: 'order' | 'booking', status: string, ref: string): string | null {
  const t = kind === 'order' ? ORDER_TEXT[status as OrderStatus] : BOOKING_TEXT[status as BookingStatus];
  if (!t) return null;
  return `Shafi Shifa (${ref}): ${t.en}\nشافی شفا (${ref}): ${t.ur}\nEmergency / ایمرجنسی: 1122`;
}

/** WhatsApp wants 92XXXXXXXXXX. Anything else is not a Pakistani mobile we can message. */
export function whatsappRecipient(rawPhone: unknown): string | null {
  if (typeof rawPhone !== 'string' || !rawPhone.trim()) return null;
  const n = normalizePakistanPhone(rawPhone);
  return /^92\d{10}$/.test(n) ? n : null;
}

/** For lists: keep the number usable for the admin but never log it in full. */
export function maskPhone(rawPhone: unknown): string {
  const s = typeof rawPhone === 'string' ? rawPhone.replace(/\s+/g, '') : '';
  if (s.length < 7) return s ? '***' : '';
  return `${s.slice(0, 4)}***${s.slice(-3)}`;
}

// ------------------------------------------------------------------ stores
export interface QueueStores {
  listOrders: (limit: number) => Promise<Row[]>;
  getOrder: (id: string) => Promise<Row | null>;
  updateOrder: (id: string, patch: Row) => Promise<void>;
  listBookings: (limit: number) => Promise<Row[]>;
  getBooking: (id: string) => Promise<Row | null>;
  updateBooking: (id: string, patch: Row) => Promise<void>;
  sendWhatsApp: (to: string, text: string) => Promise<{ sent: boolean; reason?: string }>;
}

function tokensMatch(given: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

const ID = /^[A-Za-z0-9_-]{1,128}$/;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

/** stores = null: the admin page answers 503 instead of guessing (e.g. no Firestore / Supabase env). */
export function createQueueAdminRouter(params: { adminSecret: string; stores: QueueStores | null }) {
  const router = express.Router();
  const failures = new Map<string, { count: number; since: number }>();

  router.use(express.json({ limit: '16kb' }));
  router.use((req: Request, res: Response, next: NextFunction) => {
    if (!params.adminSecret || params.adminSecret.length < 24) {
      return res.status(503).json({ error: 'Admin is not set up: ROSTER_ADMIN_SECRET must be at least 24 characters.' });
    }
    const ip = req.ip ?? 'unknown';
    const now = Date.now();
    const f = failures.get(ip);
    if (f && now - f.since < WINDOW_MS && f.count >= MAX_FAILURES) {
      return res.status(429).json({ error: 'Too many failed attempts. Try again later.' });
    }
    if (!tokensMatch(req.header('x-admin-token') ?? '', params.adminSecret)) {
      const fresh = !f || now - f.since >= WINDOW_MS;
      failures.set(ip, { count: fresh ? 1 : f!.count + 1, since: fresh ? now : f!.since });
      return res.status(401).json({ error: 'Wrong admin token' });
    }
    failures.delete(ip);
    if (!params.stores) return res.status(503).json({ error: 'Queues are not connected to their databases yet.' });
    return next();
  });

  const stores = () => params.stores as QueueStores;
  const wantStatus = (req: Request) => (typeof req.query.status === 'string' ? req.query.status : '');

  // ---------------------------------------------------------------- ShafiPharm orders
  router.get('/orders', async (req, res) => {
    try {
      const filter = wantStatus(req);
      const rows = await stores().listOrders(200);
      const orders = rows
        .map((o) => ({
          id: String(o.id ?? ''),
          orderId: String(o.orderId ?? o.id ?? ''),
          status: currentOrderStatus(o.status),
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : null,
          customerName: typeof o.customerName === 'string' ? o.customerName : null,
          contactPhone: typeof o.contactPhone === 'string' ? o.contactPhone : null,
          deliveryAddress: typeof o.deliveryAddress === 'string' ? o.deliveryAddress : null,
          items: Array.isArray(o.items) ? o.items : [],
          totalAmount: typeof o.totalAmount === 'number' ? o.totalAmount : null,
          paymentMethod: typeof o.paymentMethod === 'string' ? o.paymentMethod : null,
          notes: typeof o.notes === 'string' ? o.notes : null,
          nextStatuses: ORDER_NEXT[currentOrderStatus(o.status)],
        }))
        .filter((o) => !filter || o.status === filter);
      return res.json({ orders });
    } catch (err) {
      console.error('[Shafi Shifa] admin orders list failed', err);
      return res.status(500).json({ error: 'Could not load orders.' });
    }
  });

  router.post('/orders/:id/status', async (req, res) => {
    const id = String(req.params.id ?? '');
    const to = String(req.body?.status ?? '');
    if (!ID.test(id)) return res.status(400).json({ error: 'Bad order id.' });
    try {
      const order = await stores().getOrder(id);
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      if (!canMoveOrder(order.status, to)) {
        return res.status(409).json({
          error: `Cannot move an order from "${currentOrderStatus(order.status)}" to "${to}".`,
          allowed: ORDER_NEXT[currentOrderStatus(order.status)],
        });
      }
      await stores().updateOrder(id, { status: to, updatedAt: new Date().toISOString() });
      const ref = String(order.orderId ?? id).slice(0, 24);
      const text = statusMessage('order', to, ref);
      const recipient = whatsappRecipient(order.contactPhone);
      const whatsapp = text && recipient ? await stores().sendWhatsApp(recipient, text) : { sent: false, reason: recipient ? 'no_message_for_status' : 'no_valid_phone' };
      return res.json({ ok: true, id, status: to, whatsapp });
    } catch (err) {
      console.error('[Shafi Shifa] admin order status failed', err);
      return res.status(500).json({ error: 'Could not update the order.' });
    }
  });

  // ---------------------------------------------------------------- Home Shifa bookings
  router.get('/home-shifa', async (req, res) => {
    try {
      const filter = wantStatus(req);
      const rows = await stores().listBookings(200);
      const bookings = rows
        .map((b) => ({
          id: String(b.id ?? ''),
          status: currentBookingStatus(b.status),
          createdAt: typeof b.created_at === 'string' ? b.created_at : null,
          nodeId: typeof b.node_id === 'number' ? b.node_id : null,
          patientPhone: typeof b.patient_phone === 'string' ? b.patient_phone : null,
          serviceType: typeof b.service_type === 'string' ? b.service_type : null,
          preferredSlot: typeof b.preferred_slot === 'string' ? b.preferred_slot : null,
          urgencyChosenByPatient: typeof b.triage_urgency === 'string' ? b.triage_urgency : null,
          nextStatuses: BOOKING_NEXT[currentBookingStatus(b.status)],
        }))
        .filter((b) => !filter || b.status === filter);
      return res.json({ bookings });
    } catch (err) {
      console.error('[Shafi Shifa] admin home-shifa list failed', err);
      return res.status(500).json({ error: 'Could not load Home Shifa bookings.' });
    }
  });

  router.post('/home-shifa/:id/status', async (req, res) => {
    const id = String(req.params.id ?? '');
    const to = String(req.body?.status ?? '');
    if (!ID.test(id)) return res.status(400).json({ error: 'Bad booking id.' });
    try {
      const booking = await stores().getBooking(id);
      if (!booking) return res.status(404).json({ error: 'Booking not found.' });
      if (!canMoveBooking(booking.status, to)) {
        return res.status(409).json({
          error: `Cannot move a booking from "${currentBookingStatus(booking.status)}" to "${to}".`,
          allowed: BOOKING_NEXT[currentBookingStatus(booking.status)],
        });
      }
      await stores().updateBooking(id, { status: to });
      const text = statusMessage('booking', to, `HS-${id.slice(0, 8).toUpperCase()}`);
      const recipient = whatsappRecipient(booking.patient_phone);
      const whatsapp = text && recipient ? await stores().sendWhatsApp(recipient, text) : { sent: false, reason: recipient ? 'no_message_for_status' : 'no_valid_phone' };
      return res.json({ ok: true, id, status: to, whatsapp });
    } catch (err) {
      console.error('[Shafi Shifa] admin home-shifa status failed', err);
      return res.status(500).json({ error: 'Could not update the booking.' });
    }
  });

  return router;
}
