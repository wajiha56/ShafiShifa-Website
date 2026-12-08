/**
 * Shafi Shifa (شافی شفا) · What happens after an admin approves a provider (SS-4A).
 * Doctor: sent to Honeybee Code Studio, which signs and publishes the profile.
 * Lab or pharmacy: one public Firestore document, "wa-{queue id}", with only what the provider gave.
 * Device dealer and website rows: nothing is published.
 * Only a WhatsApp application with public consent is ever published. Nothing missing is filled in.
 */
import crypto from 'node:crypto';
import { getHoneycombNode, isNodeInPilot } from '../../src/data/honeycombNodes.ts';
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';

type Row = Record<string, unknown>;

export type PublishState = 'not_sent' | 'sent_to_honeybee' | 'listed' | 'failed';
export interface PublishResult {
  state: PublishState;
  trackingId: string | null;
  message: string;
}

export interface PublishDeps {
  /** Saves only while the row is still Approved. Returns false when it no longer is. */
  savePublish: (id: string, patch: Row) => Promise<boolean>;
  putPublicDoc: (collection: string, docId: string, doc: Row) => Promise<void>;
  deletePublicDoc: (collection: string, docId: string) => Promise<void>;
  fetchImpl?: typeof fetch;
  env?: Record<string, string | undefined>;
  now?: () => Date;
}

const TIMEOUT_MS = 10_000;
const PUBLIC_COLLECTION: Readonly<Record<string, string>> = { Lab: 'labs_public', Pharmacy_HBCS: 'pharmacies_public' };

const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const bool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
const int = (v: unknown): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);
const detailsOf = (row: Row): Row => (row.details && typeof row.details === 'object' && !Array.isArray(row.details) ? (row.details as Row) : {});
/** Honeybee's error text is shown to the admin, but a phone number never goes into it. */
const safeError = (s: string) => s.replace(/\+?\d[\d\s-]{6,}\d/g, '***').slice(0, 300);

/** Where a lab or pharmacy is listed, or null for a category with no public document. */
export function publicDocRef(row: Row): { collection: string; docId: string } | null {
  const collection = PUBLIC_COLLECTION[String(row.onboarding_category ?? '')];
  return collection ? { collection, docId: `wa-${String(row.id)}` } : null;
}

export function signBridgeBody(rawBody: string, timestamp: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex');
}

/** The bridge contract body, or the names of what is missing. */
export function buildBridgeBody(row: Row): { body: Row; missing: string[] } {
  const d = detailsOf(row);
  const phone = normalizePakistanPhone(String(row.contact_whatsapp ?? ''));
  const required: Row = {
    queueId: text(row.id),
    fullName: text(row.entity_name),
    phone: /^92\d{10}$/.test(phone) ? `0${phone.slice(2)}` : null,
    licenseNumber: text(row.license_or_council_id),
    gender: d.gender === 'male' || d.gender === 'female' ? d.gender : null,
    departmentSlug: text(d.department_slug),
    clinicName: text(d.clinic_name),
    unionCouncil: text(getHoneycombNode(Number(row.node_id))?.area_en),
    address: text(d.address),
    checkedRegister: text(row.checked_register),
    checkedAt: text(row.checked_at),
  };
  return {
    missing: Object.keys(required).filter((k) => required[k] === null),
    body: {
      version: 1,
      category: 'Doctor',
      licenseType: 'PMDC',
      ...required,
      specialty: text(d.specialty),
      qualifications: text(d.qualifications),
      experienceYears: int(d.experience_years),
      timings: text(d.timings),
      feePkr: int(d.fee_pkr) || null,
      publishConsent: true,
    },
  };
}

/** Public lab or pharmacy document. Never the WhatsApp number, the contact person or the qualified person. */
export function buildPublicDoc(row: Row): Row {
  const d = detailsOf(row);
  const isLab = row.onboarding_category === 'Lab';
  return {
    fullName: text(row.entity_name),
    role: isLab ? 'lab' : 'pharmacy',
    address: text(d.address),
    areaName: text(getHoneycombNode(Number(row.node_id))?.area_en),
    nodeId: int(row.node_id),
    ...(isLab
      ? { testsOffered: text(d.tests_offered), homeSampleCollection: bool(d.home_sample_collection) }
      : { homeDelivery: bool(d.home_delivery) }),
    weeklySchedule: text(d.timings),
    licenceCheckedAt: text(row.checked_at),
    licenceCheckedRegister: text(row.checked_register),
    isDemo: false,
  };
}

async function sendToHoneybee(row: Row, deps: PublishDeps): Promise<PublishResult> {
  const fail = (message: string): PublishResult => ({ state: 'failed', trackingId: null, message: safeError(message) });
  const env = deps.env ?? process.env;
  const base = (env.HONEYBEE_API_URL || '').trim().replace(/\/+$/, '');
  const secret = (env.GATEWAY_BRIDGE_SECRET || '').trim();
  if (!base.startsWith('https://') || secret.length < 32) return fail('Honeybee bridge is not switched on.');

  const { body, missing } = buildBridgeBody(row);
  if (missing.length > 0) return fail(`Missing: ${missing.join(', ')}`);

  const rawBody = JSON.stringify(body);
  const timestamp = String(Math.floor((deps.now?.() ?? new Date()).getTime() / 1000));
  let res: Response;
  let answer: Row;
  try {
    res = await (deps.fetchImpl ?? fetch)(`${base}/api/gateway/bridge/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-bridge-timestamp': timestamp,
        'x-bridge-signature': signBridgeBody(rawBody, timestamp, secret),
      },
      body: rawBody,
      redirect: 'error', // the body holds a private phone: never follow it to another address
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    answer = ((await res.json().catch(() => null)) as Row | null) ?? {};
  } catch {
    return fail('Honeybee did not answer. Try again.');
  }
  const trackingId = text(answer.trackingId)?.slice(0, 80) ?? null;
  if (res.status === 409) return { state: 'sent_to_honeybee', trackingId, message: 'This doctor already applied at Honeybee.' };
  if (res.status !== 200 && res.status !== 201) return fail(`Honeybee answered ${res.status}${text(answer.error) ? `: ${answer.error}` : ''}`);
  if (!trackingId) return fail('Honeybee gave no tracking id. Try again.');
  return { state: 'sent_to_honeybee', trackingId, message: 'Sent to Honeybee for the signed profile.' };
}

/** Publishes an Approved row. Never throws: a failed publish must not look like a failed approval. */
export async function publishProvider(row: Row, deps: PublishDeps): Promise<PublishResult> {
  const none = (message: string): PublishResult => ({ state: 'not_sent', trackingId: null, message });
  const ref = publicDocRef(row);
  if (!ref && row.onboarding_category !== 'Doctor') return none('This category has no public listing yet.');
  if (row.source !== 'whatsapp' || !row.consent_public_at) return none('Not published: no public consent through WhatsApp sign-up.');
  if (!isNodeInPilot(Number(row.node_id))) return none('Not published: this area is not in the pilot.');

  let result: PublishResult;
  if (ref) {
    try {
      await deps.putPublicDoc(ref.collection, ref.docId, buildPublicDoc(row));
      result = { state: 'listed', trackingId: null, message: 'Saved in the public directory.' };
    } catch (err: any) {
      console.error('[provider publish] public document not written:', err?.message || err);
      result = { state: 'failed', trackingId: null, message: 'The public document could not be saved. Try again.' };
    }
  } else {
    result = await sendToHoneybee(row, deps);
  }

  let saved = false;
  let problem = 'it is no longer approved';
  try {
    saved = await deps.savePublish(String(row.id), {
      publish_state: result.state,
      honeybee_tracking_id: result.trackingId,
      public_doc_id: result.state === 'listed' ? ref!.docId : null,
      publish_error: result.state === 'failed' ? result.message : null,
    });
  } catch (err: any) {
    problem = 'the result could not be saved (has 20261214_provider_publish.sql been run?)';
    console.error('[provider publish] state not saved:', err?.message || err);
  }
  if (saved) return result;

  // Rejected meanwhile, or we cannot record it: a lab must not stay public without a record of it.
  if (ref) {
    try {
      await deps.deletePublicDoc(ref.collection, ref.docId);
    } catch (err: any) {
      console.error(`[provider publish] REMOVE BY HAND: ${ref.collection}/${ref.docId}`, err?.message || err);
      return { state: 'failed', trackingId: null, message: `Remove ${ref.collection}/${ref.docId} by hand in Firestore: ${problem}.` };
    }
    return { state: 'failed', trackingId: null, message: `Not published: ${problem}.` };
  }
  const sent = result.state === 'sent_to_honeybee';
  return {
    state: 'failed',
    trackingId: result.trackingId,
    message: sent ? `Sent to Honeybee (${result.trackingId ?? 'no tracking id'}), but ${problem}. Check the Honeybee review console.` : result.message,
  };
}

// ------------------------------------------------------------------ decision message
const DECISION_TEXT: Readonly<Record<string, [string, string]>> = {
  Approved: ['approved', 'منظور ہو گئی ہے'],
  Needs_Info: ['more information is needed', 'مزید معلومات درکار ہیں'],
  Rejected: ['not approved', 'منظور نہیں ہوئی'],
};

/** Body parameters of the decision template: English, then Urdu. The admin's note is never sent. */
export const decisionParams = (status: string): string[] | null => (DECISION_TEXT[status] ? [...DECISION_TEXT[status]] : null);
