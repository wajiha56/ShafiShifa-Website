import type { CoverageMode, FacilityLocation } from "./evaluateHourlyRoster";
import { normalizePakistanPhone } from "./createGujranwalaWebhook";
import { isKnownSpecialty } from "./specialtyLabels";

/**
 * Whitelists and checks what the admin panel sends before it reaches Supabase.
 * Only the listed fields are ever written, whatever else the request contains.
 */
export type AdminResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

type Input = Record<string, unknown>;
const ID = /^[A-Za-z0-9_-]{2,64}$/;
/** Firestore auto IDs are 20 letters/digits; admin-made IDs may use _ or -. Same rule as the SQL check. */
export const FIRESTORE_ID = /^[A-Za-z0-9_-]{1,128}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const COVERAGE: CoverageMode[] = ["regular", "upcoming_window", "night_early_am", "on_call_fallback"];
const FACILITY_TYPES: FacilityLocation["facility_type"][] = [
  "private_clinic", "private_hospital", "medical_complex", "public_hospital",
];
const ROLES = ["clinic_desk", "doctor", "coordinator"] as const;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const bool = (v: unknown, dflt: boolean) => (typeof v === "boolean" ? v : dflt);
const list = (v: unknown): string[] =>
  (Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,|]/) : [])
    .map((x) => String(x).trim())
    .filter(Boolean);

const has = (body: Input, k: string) => Object.prototype.hasOwnProperty.call(body, k);
const isBlank = (v: unknown) => v === null || v === "";

/** A whole number in [min, max], or null to clear. Only keys the admin sent are written. */
function optInt(body: Input, k: string, min: number, max: number, errors: string[], out: Input) {
  if (!has(body, k)) return;
  const v = body[k];
  if (isBlank(v)) return void (out[k] = null);
  const n = typeof v === "number" ? v : Number(str(v));
  if (!Number.isInteger(n) || n < min || n > max) errors.push(`${k}: whole number ${min}–${max}, or empty`);
  else out[k] = n;
}
function optBool(body: Input, k: string, errors: string[], out: Input) {
  if (!has(body, k)) return;
  const v = body[k];
  if (isBlank(v)) return void (out[k] = null);
  if (typeof v !== "boolean") errors.push(`${k}: true, false or empty`);
  else out[k] = v;
}

function done<T>(errors: string[], value: T): AdminResult<T> {
  return errors.length ? { ok: false, errors } : { ok: true, value };
}

/** Only https links: maps_url is rendered as a public link, so javascript: etc. must never get in. */
export function isSafeHttpsUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateDoctorInput(body: Input) {
  const errors: string[] = [];
  const doctor_id = str(body.doctor_id);
  const full_name = str(body.full_name);
  const primary_specialty = str(body.primary_specialty).toLowerCase();
  const phone_public = str(body.phone_public);
  const credentials = list(body.credentials);
  const secondary = list(body.secondary_specialties).map((s) => s.toLowerCase());

  if (!ID.test(doctor_id)) errors.push("doctor_id: 2–64 letters, digits, _ or - (no spaces)");
  if (!full_name || full_name.length > 120) errors.push("full_name: required, max 120 characters");
  if (!isKnownSpecialty(primary_specialty)) errors.push(`primary_specialty: unknown key "${primary_specialty}"`);
  for (const s of secondary) if (!isKnownSpecialty(s)) errors.push(`secondary_specialties: unknown key "${s}"`);
  const digits = phone_public.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 13) errors.push("phone_public: 10–13 digits");
  if (credentials.length > 10) errors.push("credentials: at most 10");

  // Optional visit facts (migration 20261203). Left out = unchanged; empty = cleared. Never defaulted.
  const facts: Input = {};
  optInt(body, "fee_pkr", 1, 100000, errors, facts);
  optBool(body, "is_female_doctor", errors, facts);
  if (has(body, "pmdc_number")) {
    const n = str(body.pmdc_number);
    if (n && !/^[A-Za-z0-9-]{3,20}$/.test(n)) errors.push("pmdc_number: 3–20 letters, digits or -");
    else facts.pmdc_number = n || null;
  }
  if (has(body, "pmdc_verified")) {
    if (body.pmdc_verified === true && !str(body.pmdc_number)) errors.push("pmdc_verified: needs pmdc_number in the same request");
    else facts.pmdc_verified = body.pmdc_verified === true;
  }
  // Link to the Firestore doctors/{id} record (migration 20261205, docs/DATA_OWNERSHIP.md).
  if (has(body, "firestore_doctor_id")) {
    const f = str(body.firestore_doctor_id);
    if (f && !FIRESTORE_ID.test(f)) errors.push("firestore_doctor_id: 1–128 letters, digits, _ or - (no spaces)");
    else facts.firestore_doctor_id = f || null;
  }

  return done(errors, {
    ...facts,
    doctor_id,
    full_name,
    credentials,
    primary_specialty,
    secondary_specialties: secondary,
    phone_public,
    is_active: bool(body.is_active, true),
    last_verified_at: new Date().toISOString(),
  });
}

export function validateFacilityInput(body: Input) {
  const errors: string[] = [];
  const facility_id = str(body.facility_id);
  const facility_name = str(body.facility_name);
  const facility_type = str(body.facility_type) as FacilityLocation["facility_type"];
  const area_or_uc = str(body.area_or_uc);
  const city = str(body.city) || "Gujranwala";
  const maps_url = str(body.maps_url);

  if (!ID.test(facility_id)) errors.push("facility_id: 2–64 letters, digits, _ or - (no spaces)");
  if (!facility_name || facility_name.length > 160) errors.push("facility_name: required, max 160 characters");
  if (!FACILITY_TYPES.includes(facility_type)) errors.push("facility_type: not a known type");
  if (!area_or_uc || area_or_uc.length > 80) errors.push("area_or_uc: required, max 80 characters");
  if (!isSafeHttpsUrl(maps_url)) errors.push("maps_url: must be an https:// link");

  const facts: Input = {};
  optBool(body, "female_staff_available", errors, facts);
  optBool(body, "ground_floor_accessible", errors, facts);
  optInt(body, "avg_wait_minutes", 1, 600, errors, facts);
  if (has(body, "queue_mode")) {
    const q = str(body.queue_mode);
    if (q && q !== "walk_in" && q !== "token") errors.push("queue_mode: walk_in, token or empty");
    else facts.queue_mode = q || null;
  }
  for (const [k, lim] of [["lat", 90], ["lng", 180]] as const) {
    if (!has(body, k)) continue;
    const v = body[k];
    if (isBlank(v)) facts[k] = null;
    else {
      const n = typeof v === "number" ? v : Number(str(v));
      if (!Number.isFinite(n) || Math.abs(n) > lim) errors.push(`${k}: a number between -${lim} and ${lim}, or empty`);
      else facts[k] = n;
    }
  }

  return done(errors, {
    ...facts,
    facility_id,
    facility_name,
    facility_type,
    city,
    area_or_uc,
    maps_url,
    supports_night_cover: bool(body.supports_night_cover, false),
    is_active: bool(body.is_active, true),
  });
}

export function validateShiftInput(body: Input) {
  const errors: string[] = [];
  const shift_id = str(body.shift_id);
  const doctor_id = str(body.doctor_id);
  const facility_id = str(body.facility_id);
  const specialty = str(body.specialty).toLowerCase();
  const start_time_local = str(body.start_time_local);
  const end_time_local = str(body.end_time_local);
  const coverage_mode = (str(body.coverage_mode) || "regular") as CoverageMode;
  const reliever = str(body.reliever_doctor_id);
  const lookahead = body.lookahead_minutes === undefined ? 180 : Number(body.lookahead_minutes);
  const days = [...new Set(list(body.days_of_week).map(Number))].sort();

  if (!ID.test(shift_id)) errors.push("shift_id: 2–64 letters, digits, _ or - (no spaces)");
  if (!ID.test(doctor_id)) errors.push("doctor_id: invalid");
  if (!ID.test(facility_id)) errors.push("facility_id: invalid");
  if (!isKnownSpecialty(specialty)) errors.push(`specialty: unknown key "${specialty}"`);
  if (!HHMM.test(start_time_local) || !HHMM.test(end_time_local)) errors.push("times: use 24-hour HH:mm, e.g. 17:00");
  if (start_time_local && start_time_local === end_time_local) errors.push("times: start and end cannot be the same");
  if (days.length === 0 || days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) errors.push("days_of_week: numbers 0 (Sun) to 6 (Sat)");
  if (!COVERAGE.includes(coverage_mode)) errors.push("coverage_mode: not a known mode");
  if (!Number.isInteger(lookahead) || lookahead < 0 || lookahead > 720) errors.push("lookahead_minutes: 0–720");
  if (reliever && !ID.test(reliever)) errors.push("reliever_doctor_id: invalid");
  if (reliever && reliever === doctor_id) errors.push("reliever_doctor_id: cannot be the same doctor");

  return done(errors, {
    shift_id,
    doctor_id,
    facility_id,
    specialty,
    days_of_week: days,
    start_time_local,
    end_time_local,
    lookahead_minutes: lookahead,
    coverage_mode,
    reliever_doctor_id: reliever || null,
    is_active: bool(body.is_active, true),
  });
}

export function validateSenderInput(body: Input) {
  const errors: string[] = [];
  const phone_normalized = normalizePakistanPhone(str(body.phone));
  const role = str(body.role) as (typeof ROLES)[number];
  const label = str(body.label);
  const allowed_facility_ids = list(body.allowed_facility_ids);
  const allowed_doctor_ids = list(body.allowed_doctor_ids);

  if (!/^92\d{10}$/.test(phone_normalized)) errors.push("phone: a Pakistani mobile, e.g. 0300 1234567");
  if (!ROLES.includes(role)) errors.push("role: clinic_desk, doctor or coordinator");
  if (role === "doctor" && allowed_doctor_ids.length === 0) errors.push("role doctor: list the doctor_id(s) this number may update");
  if (label.length > 80) errors.push("label: max 80 characters");
  for (const id of [...allowed_facility_ids, ...allowed_doctor_ids]) if (!ID.test(id)) errors.push(`invalid id "${id}"`);

  return done(errors, {
    phone_normalized,
    label,
    role,
    allowed_facility_ids,
    allowed_doctor_ids,
    is_active: bool(body.is_active, true),
    updated_at: new Date().toISOString(),
  });
}
