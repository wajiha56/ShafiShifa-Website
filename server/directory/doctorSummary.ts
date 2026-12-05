import express, { type Request, type Response } from 'express';
import { LEGACY_PLACEHOLDERS } from './publicProviderFields.ts';

/**
 * GET /api/v1/doctors/:id/summary
 *
 * One public summary of a doctor, joined from the two stores (docs/DATA_OWNERSHIP.md):
 *   Supabase roster_doctors / roster_shifts / roster_facilities  -> identity on the roster, fee, timings
 *   Firestore doctors_public (originalProviderId = firestore_doctor_id) -> verification only
 *
 * PROMPT 0 rule 5: nothing is defaulted. A field that is not stored comes back as null or is left out.
 * The private Firestore doctors/{id} record (CNIC, payment, documents) is never read here.
 */

type Row = Record<string, unknown>;

/** :id may be a roster doctor_id or a Firestore doctor id. Same character rule as both stores. */
export const DOCTOR_SUMMARY_ID = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * Licence values older admin code wrote when the real one was missing. One shared list
 * (server/directory/publicProviderFields.ts); here they count as "no number".
 */
export const PLACEHOLDER_LICENSE_VALUES: ReadonlySet<string> = LEGACY_PLACEHOLDERS.licenseNumber;

export interface DoctorSummaryShift {
  shiftId: string;
  specialty: string;
  daysOfWeek: number[];
  startTimeLocal: string;
  endTimeLocal: string;
  coverageMode: string;
  facility: {
    facilityId: string;
    name: string;
    areaOrUc: string;
    city: string;
    mapsUrl: string;
  } | null;
}

export interface DoctorSummary {
  doctorId: string;
  fullName: string;
  credentials: string[];
  primarySpecialty: string;
  secondarySpecialties: string[];
  phonePublic: string | null;
  feePkr: number | null;
  isFemaleDoctor: boolean | null;
  pmdc: { number: string | null; verified: boolean; source: 'roster' | 'firestore' | null };
  verifiedProfile: { firestoreDoctorId: string; verifiedAt: string | null } | null;
  schedule: DoctorSummaryShift[];
  sources: { roster: 'supabase'; profile: 'firestore' | null };
}

const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [];
const numOrNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const boolOrNull = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);

/** Firestore Timestamp, Date or ISO string -> ISO string; anything else -> null. */
function isoOrNull(v: unknown): string | null {
  if (typeof v === 'string') return Number.isNaN(Date.parse(v)) ? null : v;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString();
  if (v && typeof (v as { toDate?: unknown }).toDate === 'function') {
    const d = (v as { toDate: () => Date }).toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
  }
  return null;
}

/** A doctors_public mirror counts only if it is real (not demo) and an admin approved it. */
export function usableFirestoreProfile(profile: Row | null | undefined): Row | null {
  if (!profile) return null;
  if (profile.isDemo === true) return null;
  if (!isoOrNull(profile.verifiedAt)) return null;
  return profile;
}

export function buildDoctorSummary(input: {
  doctor: Row;
  shifts: Row[];
  facilities: Row[];
  firestoreProfile?: Row | null;
}): DoctorSummary {
  const d = input.doctor;
  const doctorId = String(d.doctor_id ?? '');
  const profile = usableFirestoreProfile(input.firestoreProfile);
  const firestoreDoctorId = text(d.firestore_doctor_id);

  // PMDC: the roster's own admin-checked number wins; otherwise a real number from the approved profile.
  const rosterNumber = text(d.pmdc_number);
  const rosterVerified = d.pmdc_verified === true && rosterNumber !== null;
  const profileLicense = profile ? text(profile.licenseNumber) : null;
  const profileNumber = profileLicense && !PLACEHOLDER_LICENSE_VALUES.has(profileLicense) ? profileLicense : null;

  let pmdc: DoctorSummary['pmdc'];
  if (rosterVerified) pmdc = { number: rosterNumber, verified: true, source: 'roster' };
  else if (profileNumber) pmdc = { number: profileNumber, verified: true, source: 'firestore' };
  else pmdc = { number: rosterNumber, verified: false, source: rosterNumber ? 'roster' : null };

  const facilityById = new Map(input.facilities.map((f) => [String(f.facility_id ?? ''), f]));
  const schedule: DoctorSummaryShift[] = input.shifts
    .filter((s) => String(s.doctor_id ?? '') === doctorId && s.is_active !== false)
    .map((s) => {
      const f = facilityById.get(String(s.facility_id ?? ''));
      return {
        shiftId: String(s.shift_id ?? ''),
        specialty: String(s.specialty ?? '').toLowerCase(),
        daysOfWeek: Array.isArray(s.days_of_week) ? s.days_of_week.map(Number) : [],
        startTimeLocal: String(s.start_time_local ?? ''),
        endTimeLocal: String(s.end_time_local ?? ''),
        coverageMode: String(s.coverage_mode ?? ''),
        facility: f && f.is_active !== false
          ? {
              facilityId: String(f.facility_id),
              name: String(f.facility_name ?? ''),
              areaOrUc: String(f.area_or_uc ?? ''),
              city: String(f.city ?? ''),
              mapsUrl: String(f.maps_url ?? ''),
            }
          : null,
      };
    })
    .sort((a, b) => a.startTimeLocal.localeCompare(b.startTimeLocal) || a.shiftId.localeCompare(b.shiftId));

  return {
    doctorId,
    fullName: String(d.full_name ?? ''),
    credentials: strList(d.credentials),
    primarySpecialty: String(d.primary_specialty ?? '').toLowerCase(),
    secondarySpecialties: strList(d.secondary_specialties).map((s) => s.toLowerCase()),
    phonePublic: text(d.phone_public),
    feePkr: numOrNull(d.fee_pkr),
    isFemaleDoctor: boolOrNull(d.is_female_doctor),
    pmdc,
    verifiedProfile:
      profile && firestoreDoctorId ? { firestoreDoctorId, verifiedAt: isoOrNull(profile.verifiedAt) } : null,
    schedule,
    sources: { roster: 'supabase', profile: profile ? 'firestore' : null },
  };
}

export interface DoctorSummaryLoaders {
  /** Active roster doctor whose doctor_id OR firestore_doctor_id equals id, or null. */
  findRosterDoctor: (id: string) => Promise<Row | null>;
  /** Active shifts for that doctor and the facilities they point at. */
  loadSchedule: (doctorId: string) => Promise<{ shifts: Row[]; facilities: Row[] }>;
  /** doctors_public mirror with originalProviderId = firestoreDoctorId, or null. */
  findFirestoreProfile: (firestoreDoctorId: string) => Promise<Row | null>;
}

/**
 * Router for GET /api/v1/doctors/:id/summary. Pass loaders = null when the roster is not
 * switched on (no Supabase env): the route then answers 503 instead of guessing.
 */
export function createDoctorSummaryRouter(loaders: DoctorSummaryLoaders | null) {
  const router = express.Router();

  router.get('/api/v1/doctors/:id/summary', async (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    if (!DOCTOR_SUMMARY_ID.test(id)) {
      return res.status(400).json({ success: false, error: 'Doctor id: 1–128 letters, digits, _ or -.' });
    }
    if (!loaders) {
      return res.status(503).json({ success: false, error: 'The live roster is not switched on yet.' });
    }
    try {
      const doctor = await loaders.findRosterDoctor(id);
      if (!doctor) return res.status(404).json({ success: false, error: 'Doctor not found on the roster.' });

      const doctorId = String(doctor.doctor_id ?? '');
      const firestoreDoctorId = text(doctor.firestore_doctor_id);
      const [{ shifts, facilities }, firestoreProfile] = await Promise.all([
        loaders.loadSchedule(doctorId),
        // Firestore trouble must not hide the roster facts: treat it as "no verified profile".
        firestoreDoctorId ? loaders.findFirestoreProfile(firestoreDoctorId).catch(() => null) : Promise.resolve(null),
      ]);

      res.set('Cache-Control', 'public, max-age=60');
      return res.json({ success: true, doctor: buildDoctorSummary({ doctor, shifts, facilities, firestoreProfile }) });
    } catch (err) {
      console.error('[Shafi Shifa] doctor summary failed', err);
      return res.status(500).json({ success: false, error: 'Could not load this doctor right now.' });
    }
  });

  return router;
}
