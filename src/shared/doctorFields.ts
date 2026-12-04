const PRIVATE_FIELDS = new Set([
  'cnicNumber',
  'cnicFrontFileName',
  'cnicFrontDataUrl',
  'cnicBackFileName',
  'cnicBackDataUrl',
  'pmdcCardFileName',
  'pmdcCardFileNames',
  'pmdcCardDataUrls',
  'paymentReceiptFileName',
  'paymentReceiptDataUrl',
  'paymentMethod',
  'transactionId',
  'paymentReferenceNumber',
  'registrationFee',
  'originalFee',
  'appliedPromoCode',
  'discountPercent',
  'emailAddress',
  'email',
  'verificationAudit',
  'whatsappNumber',
]);

export function splitDoctorFields(record: Record<string, any>) {
  const publicData: Record<string, any> = {};
  const privateData: Record<string, any> = {};

  for (const [key, value] of Object.entries(record || {})) {
    if (value === undefined) continue;
    if (PRIVATE_FIELDS.has(key)) {
      privateData[key] = value;
    } else {
      publicData[key] = value;
    }
  }

  return { publicData, privateData };
}

/**
 * Facts a patient wants before leaving home. Every one is optional: a missing or unclear value is left out,
 * never filled with a guess (no default fee, no assumed female doctor, no assumed ramp).
 */
export interface VisitFacts {
  feePkr?: number;
  isFemaleDoctor?: boolean;
  femaleStaffAvailable?: boolean;
  groundFloorAccessible?: boolean;
  queueMode?: 'walk_in' | 'token';
  avgWaitMinutes?: number;
  /** Only true when the record says so AND carries a PMDC number. */
  pmdcVerified?: boolean;
  pmdcNumber?: string;
}

const bool = (v: unknown): boolean | undefined => (v === true ? true : v === false ? false : undefined);
const posInt = (v: unknown, max: number): number | undefined => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= max ? Math.round(n) : undefined;
};

/** Reads visit facts from a roster row or a Firestore doctor record (snake_case or camelCase). */
export function pickVisitFacts(record: Record<string, unknown> | null | undefined): VisitFacts {
  const r = record ?? {};
  const get = (snake: string, camel: string) => (r[snake] !== undefined ? r[snake] : r[camel]);
  const out: VisitFacts = {};
  const fee = posInt(get('fee_pkr', 'feePkr'), 100_000);
  if (fee !== undefined) out.feePkr = fee;
  const f = bool(get('is_female_doctor', 'isFemaleDoctor'));
  if (f !== undefined) out.isFemaleDoctor = f;
  const fs = bool(get('female_staff_available', 'femaleStaffAvailable'));
  if (fs !== undefined) out.femaleStaffAvailable = fs;
  const g = bool(get('ground_floor_accessible', 'groundFloorAccessible'));
  if (g !== undefined) out.groundFloorAccessible = g;
  const q = get('queue_mode', 'queueMode');
  if (q === 'walk_in' || q === 'token') out.queueMode = q;
  const w = posInt(get('avg_wait_minutes', 'avgWaitMinutes'), 600);
  if (w !== undefined) out.avgWaitMinutes = w;
  const num = get('pmdc_number', 'pmdcNumber');
  if (typeof num === 'string' && num.trim()) out.pmdcNumber = num.trim();
  if (get('pmdc_verified', 'pmdcVerified') === true && out.pmdcNumber) out.pmdcVerified = true;
  return out;
}
