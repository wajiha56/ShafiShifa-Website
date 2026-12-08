import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { decisionParams, publicDocRef, publishProvider, type PublishDeps, type PublishResult } from '../providers/publishProvider.ts';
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

export const PROVIDER_STATUSES = ['Pending_HBCS_Audit', 'Needs_Info', 'Approved', 'Rejected'] as const;
export type ProviderStatus = (typeof PROVIDER_STATUSES)[number];

export const PROVIDER_REVIEW_ACTIONS = ['approve', 'needs_info', 'reject'] as const;
export type ProviderReviewAction = (typeof PROVIDER_REVIEW_ACTIONS)[number];

export const OFFICIAL_REGISTERS = ['PMDC', 'PHC', 'Punjab drug sale licence', 'DRAP'] as const;
export type OfficialRegister = (typeof OFFICIAL_REGISTERS)[number];

export const CATEGORY_REGISTER: Readonly<Record<string, OfficialRegister>> = {
  Doctor: 'PMDC',
  Lab: 'PHC',
  Pharmacy_HBCS: 'Punjab drug sale licence',
  Device_Dealer: 'DRAP',
};

const NON_PUBLIC_WEB_CATEGORIES = new Set(['Gateway_UC', 'Allied_Health']);

const PROVIDER_NEXT: Record<ProviderStatus, ProviderStatus[]> = {
  Pending_HBCS_Audit: ['Needs_Info', 'Approved', 'Rejected'],
  Needs_Info: ['Approved', 'Rejected'],
  Approved: ['Rejected'],
  Rejected: [],
};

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

function currentProviderStatus(raw: unknown): ProviderStatus {
  const s = String(raw ?? 'Pending_HBCS_Audit');
  return (PROVIDER_STATUSES as readonly string[]).includes(s) ? (s as ProviderStatus) : 'Pending_HBCS_Audit';
}

export function canMoveOrder(from: unknown, to: string): to is OrderStatus {
  return (ORDER_NEXT[currentOrderStatus(from)] as string[]).includes(to);
}

export function canMoveBooking(from: unknown, to: string): to is BookingStatus {
  return (BOOKING_NEXT[currentBookingStatus(from)] as string[]).includes(to);
}

export function canMoveProvider(from: unknown, to: string): to is ProviderStatus {
  return (PROVIDER_NEXT[currentProviderStatus(from)] as string[]).includes(to);
}

const ACTION_TO_STATUS: Record<ProviderReviewAction, ProviderStatus> = {
  approve: 'Approved',
  needs_info: 'Needs_Info',
  reject: 'Rejected',
};

/** "YYYY-MM-DD" in Pakistan, real and not in the future. Stored as noon PKT, so the date reads the same in UTC. */
function parseCheckedAtDate(raw: unknown, now: Date): string | null {
  if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const noon = new Date(`${raw}T12:00:00+05:00`);
  if (Number.isNaN(noon.getTime()) || noon.toISOString().slice(0, 10) !== raw) return null;
  const todayPkt = new Date(now.getTime() + 5 * 3600_000).toISOString().slice(0, 10);
  return raw > todayPkt ? null : noon.toISOString();
}

/** PMDC "123-P", "123 p" and "123P" are the same licence. Same rule as the licence_key column. */
const licenceKey = (raw: unknown) => (typeof raw === 'string' ? raw.toUpperCase().replace(/[^A-Z0-9]/g, '') : '');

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
  /** Newest first. */
  listProviders?: (limit: number) => Promise<Row[]>;
  getProvider?: (id: string) => Promise<Row | null>;
  updateProviderReview?: (id: string, expectedStatus: ProviderStatus, patch: Row) => Promise<boolean>;
  /** Without this an approval is only recorded, and nothing is published. */
  publish?: PublishDeps;
  /** Sends WHATSAPP_DECISION_TEMPLATE. Left out when the template name is empty. */
  sendDecision?: (to: string, bodyParams: string[]) => Promise<{ sent: boolean; reason?: string }>;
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
export function createQueueAdminRouter(params: {
  adminSecret: string;
  stores: QueueStores | null;
  now?: () => Date;
}) {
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
  const nowFn = () => (params.now ? params.now() : new Date());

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

  // ---------------------------------------------------------------- Providers (HBCS onboarding queue)
  router.get('/providers', async (req, res) => {
    const listProviders = stores().listProviders;
    if (!listProviders) {
      return res.status(503).json({ error: 'Provider queue is not connected yet.' });
    }
    try {
      const filter = wantStatus(req);
      // All recent rows, so a duplicate licence is found whatever the status filter shows.
      const rows = await listProviders(1000);
      const licences = new Map<string, number>();
      for (const row of rows) {
        const k = licenceKey(row.license_or_council_id);
        if (k) licences.set(k, (licences.get(k) ?? 0) + 1);
      }
      const providers = rows
        .map((p) => {
          const status = currentProviderStatus(p.verification_status);
          const category = typeof p.onboarding_category === 'string' ? p.onboarding_category : null;
          return {
            id: String(p.id ?? ''),
            category,
            status,
            createdAt: typeof p.created_at === 'string' ? p.created_at : null,
            nodeId: typeof p.node_id === 'number' ? p.node_id : null,
            entityName: typeof p.entity_name === 'string' ? p.entity_name : null,
            licenceId: typeof p.license_or_council_id === 'string' ? p.license_or_council_id : null,
            contactWhatsapp: typeof p.contact_whatsapp === 'string' ? p.contact_whatsapp : null,
            source: typeof p.source === 'string' ? p.source : null,
            phoneVerifiedAt: typeof p.phone_verified_at === 'string' ? p.phone_verified_at : null,
            consentPublicAt: typeof p.consent_public_at === 'string' ? p.consent_public_at : null,
            consentTextVersion: typeof p.consent_text_version === 'string' ? p.consent_text_version : null,
            details: p.details && typeof p.details === 'object' && !Array.isArray(p.details) ? (p.details as Row) : {},
            reviewNote: typeof p.review_note === 'string' ? p.review_note : null,
            reviewedBy: typeof p.reviewed_by === 'string' ? p.reviewed_by : null,
            reviewedAt: typeof p.reviewed_at === 'string' ? p.reviewed_at : null,
            checkedRegister: typeof p.checked_register === 'string' ? p.checked_register : null,
            checkedAt: typeof p.checked_at === 'string' ? p.checked_at : null,
            coldChainAvailable: p.cold_chain_available === true,
            publishState: typeof p.publish_state === 'string' ? p.publish_state : 'not_sent',
            honeybeeTrackingId: typeof p.honeybee_tracking_id === 'string' ? p.honeybee_tracking_id : null,
            publishError: typeof p.publish_error === 'string' ? p.publish_error : null,
            canPublish:
              status === 'Approved' &&
              p.source === 'whatsapp' &&
              !!p.consent_public_at &&
              (category === 'Doctor' || !!publicDocRef(p)) &&
              (p.publish_state === 'failed' || (p.publish_state ?? 'not_sent') === 'not_sent'),
            duplicateLicence: (licences.get(licenceKey(p.license_or_council_id)) ?? 0) > 1,
            nextStatuses: PROVIDER_NEXT[status].filter((s) => s !== 'Approved' || !NON_PUBLIC_WEB_CATEGORIES.has(category ?? '')),
          };
        })
        .filter((p) => !filter || p.status === filter)
        .slice(0, 200);
      return res.json({ providers });
    } catch (err) {
      console.error('[Shafi Shifa] admin providers list failed', err);
      return res.status(500).json({ error: 'Could not load provider applications.' });
    }
  });

  router.post('/providers/:id/review', async (req, res) => {
    const getProvider = stores().getProvider;
    const updateProviderReview = stores().updateProviderReview;
    if (!getProvider || !updateProviderReview) {
      return res.status(503).json({ error: 'Provider queue is not connected yet.' });
    }

    const id = String(req.params.id ?? '');
    if (!ID.test(id)) return res.status(400).json({ error: 'Bad provider id.' });

    const action = String(req.body?.action ?? '') as ProviderReviewAction;
    if (!(PROVIDER_REVIEW_ACTIONS as readonly string[]).includes(action)) {
      return res.status(400).json({ error: 'Action must be approve, needs_info, or reject.' });
    }

    try {
      const row = await getProvider(id);
      if (!row) return res.status(404).json({ error: 'Provider application not found.' });

      const category = typeof row.onboarding_category === 'string' ? row.onboarding_category : '';
      if (action === 'approve' && NON_PUBLIC_WEB_CATEGORIES.has(category)) {
        return res.status(409).json({ error: 'This category has no public listing yet.' });
      }

      const fromStatus = currentProviderStatus(row.verification_status);
      // The admin must be deciding on what their screen showed, not on another admin's newer decision.
      if (req.body?.seenStatus !== fromStatus) {
        return res.status(409).json({ error: 'This application changed since you loaded it. Reload and look again.' });
      }
      const toStatus = ACTION_TO_STATUS[action];
      if (!canMoveProvider(fromStatus, toStatus)) {
        return res.status(409).json({
          error: `Cannot move a provider from "${fromStatus}" to "${toStatus}".`,
          allowed: PROVIDER_NEXT[fromStatus],
        });
      }

      const currentNow = nowFn();
      const rawNote = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
      const patch: Row = {
        verification_status: toStatus,
        reviewed_by: 'admin',
        reviewed_at: currentNow.toISOString(),
      };

      if (action === 'approve') {
        const expectedRegister = CATEGORY_REGISTER[category];
        const givenRegister = typeof req.body?.checkedRegister === 'string' ? req.body.checkedRegister.trim() : '';
        if (!expectedRegister || givenRegister !== expectedRegister) {
          return res.status(400).json({
            error: `checkedRegister must be "${expectedRegister ?? 'valid register'}" for category ${category}.`,
          });
        }
        const checkedAtIso = parseCheckedAtDate(req.body?.checkedAt, currentNow);
        if (!checkedAtIso) {
          return res.status(400).json({ error: 'checkedAt must be a valid date and not in the future.' });
        }
        patch.checked_register = givenRegister;
        patch.checked_at = checkedAtIso;
        if (rawNote.length > 500) return res.status(400).json({ error: 'Note must be 500 characters or fewer.' });
        patch.review_note = rawNote || null; // an old "needs info" note does not stay on an approved row
      } else {
        if (rawNote.length < 3 || rawNote.length > 500) {
          return res.status(400).json({ error: 'Note must be 3 to 500 characters.' });
        }
        patch.review_note = rawNote;
      }

      // A rejected lab or pharmacy must never stay public, so its document goes first.
      const publishDeps = stores().publish;
      const listed = fromStatus === 'Approved' ? publicDocRef(row) : null;
      const unlist = async () => {
        if (listed && publishDeps) await publishDeps.deletePublicDoc(listed.collection, listed.docId);
      };
      try {
        await unlist();
      } catch (err) {
        console.error('[Shafi Shifa] public document not removed', err);
        return res.status(502).json({ error: 'The public listing could not be removed, so nothing was changed. Try again.' });
      }

      const updated = await updateProviderReview(id, fromStatus, patch);
      if (!updated) {
        return res.status(409).json({ error: 'Status changed by another admin. Reload and try again.' });
      }

      let publish: PublishResult | null = null;
      if (toStatus === 'Approved' && publishDeps) {
        publish = await publishProvider({ ...row, ...patch, id }, publishDeps);
      } else if (fromStatus === 'Approved') {
        // Again: a Retry may have listed it between the first removal and the decision.
        const gone = await unlist().then(() => true, () => false);
        const trackingId = typeof row.honeybee_tracking_id === 'string' ? row.honeybee_tracking_id : null;
        if (!gone) {
          publish = { state: 'failed', trackingId, message: `Check that ${listed!.collection}/${listed!.docId} is gone in Firestore.` };
        } else if (trackingId || row.publish_state === 'sent_to_honeybee') {
          publish = { state: 'sent_to_honeybee', trackingId, message: `Also revoke in the Honeybee review console (${trackingId ?? 'no tracking id'}).` };
        }
      }

      let decision: { sent: boolean; reason?: string } | null = null;
      const to = whatsappRecipient(row.contact_whatsapp);
      const words = decisionParams(toStatus);
      const sendDecision = stores().sendDecision;
      if (sendDecision && row.source === 'whatsapp' && to && words) {
        decision = await sendDecision(to, words).catch(() => ({ sent: false, reason: 'send_failed' }));
      }

      return res.json({ ok: true, id, status: toStatus, publish, whatsapp: decision });
    } catch (err) {
      if ((err as { code?: unknown })?.code === '23505') {
        return res.status(409).json({ error: 'Another approved application already has this licence.' });
      }
      console.error('[Shafi Shifa] admin provider review failed', err);
      return res.status(500).json({ error: 'Could not update provider application.' });
    }
  });

  /** Retry, after a failed publish or for a row approved before publishing was switched on. */
  router.post('/providers/:id/publish', async (req, res) => {
    const { getProvider, publish } = stores();
    if (!getProvider || !publish) return res.status(503).json({ error: 'Publishing is not connected yet.' });
    const id = String(req.params.id ?? '');
    if (!ID.test(id)) return res.status(400).json({ error: 'Bad provider id.' });
    try {
      const row = await getProvider(id);
      if (!row) return res.status(404).json({ error: 'Provider application not found.' });
      if (row.verification_status !== 'Approved') return res.status(409).json({ error: 'Only an approved application can be published.' });
      if (row.publish_state === 'listed' || row.publish_state === 'sent_to_honeybee') {
        return res.status(409).json({ error: 'This application is already published or sent.' });
      }
      return res.json({ ok: true, id, publish: await publishProvider({ ...row, id }, publish) });
    } catch (err) {
      console.error('[Shafi Shifa] admin provider publish failed', err);
      return res.status(500).json({ error: 'Could not publish this application.' });
    }
  });

  return router;
}
