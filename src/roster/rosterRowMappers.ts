import type {
  DoctorProfile,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import type { AuthorizedSenderRule } from "./createGujranwalaWebhook";

type Row = Record<string, unknown>;

export function rowToOverride(row: Row): LiveStatusOverride {
  return {
    override_id: String(row.override_id ?? ""),
    shift_id: String(row.shift_id ?? ""),
    doctor_id: String(row.doctor_id ?? ""),
    facility_id: String(row.facility_id ?? ""),
    effective_date: String(row.effective_date ?? ""),
    status: row.status as LiveStatusOverride["status"],
    delay_minutes: typeof row.delay_minutes === "number" ? row.delay_minutes : 0,
    status_note: typeof row.status_note === "string" ? row.status_note : undefined,
    reliever_doctor_id:
      typeof row.reliever_doctor_id === "string" ? row.reliever_doctor_id : null,
    expires_at: String(row.expires_at ?? ""),
    updated_at: typeof row.updated_at === "string" ? row.updated_at : undefined,
  };
}

export function rowToNightState(row: Row): NightCoverStateInput {
  const start = typeof row.window_start === "string" ? row.window_start : null;
  const end = typeof row.window_end === "string" ? row.window_end : null;
  return {
    facilityId: String(row.facility_id ?? ""),
    specialty: String(row.specialty ?? "").toLowerCase(),
    effectiveDate: String(row.effective_date ?? ""),
    active: Boolean(row.active),
    window: start && end ? { start, end } : undefined,
  };
}

const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export function rowToDoctor(row: Row): DoctorProfile {
  const secondary = strArr(row.secondary_specialties).map((s) => s.toLowerCase());
  return {
    doctor_id: String(row.doctor_id ?? ""),
    full_name: String(row.full_name ?? ""),
    credentials: strArr(row.credentials),
    primary_specialty: String(row.primary_specialty ?? "").toLowerCase(),
    secondary_specialties: secondary.length ? secondary : undefined,
    phone_public: String(row.phone_public ?? ""),
    last_verified_at: String(row.last_verified_at ?? ""),
  };
}

export function rowToFacility(row: Row): FacilityLocation {
  return {
    facility_id: String(row.facility_id ?? ""),
    facility_name: String(row.facility_name ?? ""),
    facility_type: (row.facility_type as FacilityLocation["facility_type"]) ?? "private_clinic",
    city: String(row.city ?? "Gujranwala"),
    area_or_uc: String(row.area_or_uc ?? ""),
    maps_url: String(row.maps_url ?? ""),
    supports_night_cover: Boolean(row.supports_night_cover),
  };
}

export function rowToShift(row: Row): ShiftRule {
  return {
    shift_id: String(row.shift_id ?? ""),
    doctor_id: String(row.doctor_id ?? ""),
    facility_id: String(row.facility_id ?? ""),
    specialty: String(row.specialty ?? "").toLowerCase(),
    days_of_week: Array.isArray(row.days_of_week) ? row.days_of_week.map(Number) : [0, 1, 2, 3, 4, 5, 6],
    start_time_local: String(row.start_time_local ?? ""),
    end_time_local: String(row.end_time_local ?? ""),
    lookahead_minutes: typeof row.lookahead_minutes === "number" ? row.lookahead_minutes : 180,
    coverage_mode: (row.coverage_mode as ShiftRule["coverage_mode"]) ?? "regular",
    reliever_doctor_id: typeof row.reliever_doctor_id === "string" ? row.reliever_doctor_id : null,
  };
}

export function rowToSender(row: Row): AuthorizedSenderRule {
  const facilities = strArr(row.allowed_facility_ids);
  const doctors = strArr(row.allowed_doctor_ids);
  return {
    phoneNormalized: String(row.phone_normalized ?? ""),
    role: (row.role as AuthorizedSenderRule["role"]) ?? "clinic_desk",
    allowedFacilityIds: facilities.length ? facilities : undefined,
    allowedDoctorIds: doctors.length ? doctors : undefined,
  };
}
