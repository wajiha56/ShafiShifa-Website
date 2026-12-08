import zonesData from '../../src/data/zones.json' with { type: 'json' };

/**
 * One place that decides what goes into a public provider profile (doctors_public, pharmacies_public,
 * labs_public) and what the public API returns.
 *
 * PROMPT 0 rule 5: a field the provider never gave is null. It is never filled with a sample value.
 *
 * Older code stored these strings when the real value was missing. They are not facts, so on read
 * they count as "not provided". Gender 'other' and specialty 'General Practitioner' were also used as
 * fillers, but a real provider may have chosen them, so they are only no longer written as defaults.
 */
export const LEGACY_PLACEHOLDERS = {
  licenseNumber: new Set(['PMDC-VERIFIED', 'N/A']),
  feeRange: new Set(['PKR 1000 - 2000']),
  weeklySchedule: new Set(['Mon - Sat: 9 AM - 2 PM']),
} as const;

type Row = Record<string, unknown>;

interface Zone {
  id: string;
  nameEn: string;
  lat: number | null;
  lng: number | null;
  verified?: boolean;
}

const ZONES = zonesData as Zone[];

/** Trimmed non-empty string that is not a known placeholder, else null. */
export function realText(v: unknown, placeholders?: ReadonlySet<string>): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if (!t || placeholders?.has(t)) return null;
  return t;
}

const realNumber = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const realBool = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
const realList = (v: unknown): string[] | null => {
  if (!Array.isArray(v)) return null;
  const list = v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim());
  return list.length ? list : null;
};

/** Zone by id or English name, or null. Never falls back to a default zone. */
export function resolveZone(ref: unknown): Zone | null {
  const r = realText(ref);
  if (!r) return null;
  return ZONES.find((z) => z.id === r || z.nameEn === r) ?? null;
}

/** First real value among the given keys. */
function pick<T>(rows: Row[], keys: string[], read: (v: unknown) => T | null): T | null {
  for (const row of rows) for (const k of keys) {
    const v = read(row[k]);
    if (v !== null) return v;
  }
  return null;
}

/**
 * Profile fields copied from the private record into the public mirror.
 * `changes` (e.g. what the provider just sent) wins over `source` (the stored private record).
 */
export function buildPublicProviderFields(source: Row, changes: Row = {}) {
  const rows = [changes, source];
  const zoneRef = pick(rows, ['zoneId', 'district'], (v) => realText(v));
  const zone = resolveZone(zoneRef);
  return {
    fullName: pick(rows, ['fullName', 'name'], (v) => realText(v)),
    gender: pick(rows, ['gender'], (v) => realText(v)),
    specialty: pick(rows, ['specialty'], (v) => realText(v)),
    // Keep the provider's own zone text even if it is not in zones.json, so an admin can see and fix it.
    zoneId: zone?.id ?? zoneRef,
    lat: zone?.lat ?? pick(rows, ['lat'], realNumber),
    lng: zone?.lng ?? pick(rows, ['lng'], realNumber),
    whatsappPhone: pick(rows, ['whatsappPhone', 'phone'], (v) => realText(v)),
    languages: pick(rows, ['languages'], realList),
    feeRange: pick(rows, ['feeRange'], (v) => realText(v, LEGACY_PLACEHOLDERS.feeRange)),
    weeklySchedule: pick(rows, ['weeklySchedule'], (v) => realText(v, LEGACY_PLACEHOLDERS.weeklySchedule)),
    homeVisitAvailable: pick(rows, ['homeVisitAvailable'], realBool),
    availableAtMyPlace: pick(rows, ['availableAtMyPlace'], realBool),
    licenseNumber: pick(rows, ['licenseNumber', 'pmdcNumber', 'licenseNo'], (v) =>
      realText(v, LEGACY_PLACEHOLDERS.licenseNumber)
    ),
  };
}

/** What GET /api/public/provider/:id returns. Missing or placeholder values come back as null. */
export function toPublicProviderResponse(record: Row & { id: string }) {
  const f = buildPublicProviderFields(record);
  return {
    id: record.id,
    fullName: f.fullName,
    role: realText(record.role),
    gender: f.gender,
    specialty: f.specialty,
    zoneId: f.zoneId,
    lat: f.lat,
    lng: f.lng,
    whatsappPhone: f.whatsappPhone,
    languages: f.languages,
    feeRange: f.feeRange,
    status: record.status === 'ONLINE' ? 'ONLINE' : 'OFFLINE',
    weeklySchedule: f.weeklySchedule,
    verifiedAt: realText(record.verifiedAt),
    licenseNumber: f.licenseNumber,
    homeVisitAvailable: f.homeVisitAvailable,
    availableAtMyPlace: f.availableAtMyPlace,
    // Labs and pharmacies that joined on WhatsApp (server/providers/publishProvider.ts).
    address: realText(record.address),
    areaName: realText(record.areaName),
    testsOffered: realText(record.testsOffered),
    homeSampleCollection: realBool(record.homeSampleCollection),
    homeDelivery: realBool(record.homeDelivery),
    licenceCheckedAt: realText(record.licenceCheckedAt),
    licenceCheckedRegister: realText(record.licenceCheckedRegister),
    isDemo: record.isDemo === true,
  };
}
