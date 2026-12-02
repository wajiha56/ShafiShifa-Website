import {
  CoverageMode,
  DoctorProfile,
  FacilityLocation,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { AuthorizedSenderRule, normalizePakistanPhone } from "./createGujranwalaWebhook";

const VALID_COVERAGE_MODES: CoverageMode[] = [
  "regular",
  "upcoming_window",
  "night_early_am",
  "on_call_fallback",
];

const VALID_FACILITY_TYPES: FacilityLocation["facility_type"][] = [
  "private_clinic",
  "private_hospital",
  "medical_complex",
  "public_hospital",
];

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** Non-empty, non-comment lines, with the header row (if any) removed. */
function dataLines(csvText: string, headerFirstCell: string): string[] {
  const lines = csvText
    .replace(/^﻿/, "") // Excel adds a BOM to UTF-8 CSVs
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));
  if (lines.length === 0) return [];
  const first = splitCsvLine(lines[0])[0]?.toLowerCase();
  return first === headerFirstCell ? lines.slice(1) : lines;
}

function splitMultiValue(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw.split(/[|;]/).map((item) => item.trim()).filter(Boolean);
}

function parseDaysOfWeek(rawDays: string): number[] {
  const tokens = splitMultiValue(rawDays);
  if (tokens.length === 0) return [0, 1, 2, 3, 4, 5, 6];
  const days = new Set<number>();
  for (const tok of tokens) {
    const range = tok.match(/^([0-6])-([0-6])$/);
    if (range) {
      for (let d = Number(range[1]); d <= Number(range[2]); d += 1) days.add(d);
    } else if (/^[0-6]$/.test(tok)) {
      days.add(Number(tok));
    }
  }
  return days.size > 0 ? [...days].sort() : [0, 1, 2, 3, 4, 5, 6];
}

export function parseDoctorsFromCsv(
  csvText: string,
  defaultVerifiedAt: string = new Date().toISOString()
): DoctorProfile[] {
  const doctors: DoctorProfile[] = [];
  for (const line of dataLines(csvText, "doctor_id")) {
    const cols = splitCsvLine(line);
    const doctorId = cols[0] ?? "";
    const fullName = cols[1] ?? "";
    if (!doctorId || !fullName) continue;

    const credentials = splitMultiValue(cols[2]);
    const secondary = splitMultiValue(cols[4]).map((s) => s.toLowerCase());
    doctors.push({
      doctor_id: doctorId,
      full_name: fullName,
      credentials: credentials.length > 0 ? credentials : ["MBBS"],
      primary_specialty: (cols[3] || "general_medicine").toLowerCase(),
      secondary_specialties: secondary.length > 0 ? secondary : undefined,
      phone_public: cols[5] || "+92-55-0000000",
      last_verified_at: cols[6] || defaultVerifiedAt,
    });
  }
  return doctors;
}

export function parseFacilitiesFromCsv(csvText: string): FacilityLocation[] {
  const facilities: FacilityLocation[] = [];
  for (const line of dataLines(csvText, "facility_id")) {
    const cols = splitCsvLine(line);
    const facilityId = cols[0] ?? "";
    const facilityName = cols[1] ?? "";
    if (!facilityId || !facilityName) continue;

    const rawType = (cols[2] || "private_clinic").toLowerCase() as FacilityLocation["facility_type"];
    const city = cols[3] || "Gujranwala";
    const areaOrUc = cols[4] || "Model Town";
    const nightRaw = (cols[6] ?? "false").toLowerCase();

    facilities.push({
      facility_id: facilityId,
      facility_name: facilityName,
      facility_type: VALID_FACILITY_TYPES.includes(rawType) ? rawType : "private_clinic",
      city,
      area_or_uc: areaOrUc,
      maps_url:
        cols[5] ||
        `https://maps.google.com/?q=${encodeURIComponent(`${facilityName} ${areaOrUc} ${city}`)}`,
      supports_night_cover: ["true", "1", "yes"].includes(nightRaw),
    });
  }
  return facilities;
}

export function parseShiftsFromCsv(csvText: string): ShiftRule[] {
  const rules: ShiftRule[] = [];
  for (const line of dataLines(csvText, "shift_id")) {
    const cols = splitCsvLine(line);
    const shiftId = cols[0] ?? "";
    const doctorId = cols[1] ?? "";
    const facilityId = cols[2] ?? "";
    if (!shiftId || !doctorId || !facilityId) continue;

    const rawLookahead = Number(cols[7]);
    const rawMode = (cols[8] || "regular").toLowerCase() as CoverageMode;
    const relieverRaw = (cols[9] ?? "").trim();

    rules.push({
      shift_id: shiftId,
      doctor_id: doctorId,
      facility_id: facilityId,
      specialty: (cols[3] || "general_medicine").toLowerCase(),
      days_of_week: parseDaysOfWeek(cols[4] ?? ""),
      start_time_local: cols[5] || "09:00",
      end_time_local: cols[6] || "12:00",
      lookahead_minutes: Number.isFinite(rawLookahead) && rawLookahead > 0 ? rawLookahead : 180,
      coverage_mode: VALID_COVERAGE_MODES.includes(rawMode) ? rawMode : "regular",
      reliever_doctor_id:
        relieverRaw && relieverRaw.toLowerCase() !== "null" ? relieverRaw : null,
    });
  }
  return rules;
}

export function exportShiftsToCsv(shifts: ShiftRule[]): string {
  const header =
    "shift_id,doctor_id,facility_id,specialty,days_of_week,start_time_local,end_time_local,lookahead_minutes,coverage_mode,reliever_doctor_id";
  const cell = (val: string | number | null | undefined) => {
    const s = val === null || val === undefined ? "" : String(val);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const rows = shifts.map((s) =>
    [
      s.shift_id,
      s.doctor_id,
      s.facility_id,
      s.specialty,
      s.days_of_week.join("|"),
      s.start_time_local,
      s.end_time_local,
      s.lookahead_minutes ?? 180,
      s.coverage_mode,
      s.reliever_doctor_id ?? "",
    ].map(cell).join(",")
  );
  return [header, ...rows].join("\n");
}

export interface RosterValidationResult {
  ok: boolean;
  warnings: string[];
  errors: string[];
}

export function validateProductionRosterConfig(params: {
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  authorizedSenders: AuthorizedSenderRule[];
}): RosterValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];

  const doctorIds = new Set<string>();
  for (const doc of params.doctors) {
    if (doctorIds.has(doc.doctor_id)) errors.push(`Duplicate doctor_id: ${doc.doctor_id}`);
    doctorIds.add(doc.doctor_id);
    if (/TODO/i.test(doc.doctor_id) || /TODO/i.test(doc.full_name)) {
      warnings.push(`Placeholder TODO found on doctor ${doc.doctor_id}`);
    }
    if (/0000000$/.test(doc.phone_public.replace(/[^\d]/g, ""))) {
      warnings.push(`Placeholder phone on doctor ${doc.doctor_id}`);
    }
  }

  const facilityIds = new Set<string>();
  for (const fac of params.facilities) {
    if (facilityIds.has(fac.facility_id)) errors.push(`Duplicate facility_id: ${fac.facility_id}`);
    facilityIds.add(fac.facility_id);
    if (/TODO/i.test(fac.facility_id) || /TODO/i.test(fac.facility_name)) {
      warnings.push(`Placeholder TODO found on facility ${fac.facility_id}`);
    }
    if (!/^https:\/\//i.test(fac.maps_url)) {
      errors.push(`Facility ${fac.facility_id} maps_url must start with https://`);
    }
  }

  const shiftIds = new Set<string>();
  for (const shift of params.shifts) {
    const id = shift.shift_id;
    if (shiftIds.has(id)) errors.push(`Duplicate shift_id: ${id}`);
    shiftIds.add(id);
    if (/\s/.test(id)) errors.push(`Shift ${id} has spaces in its id (WhatsApp commands split on spaces)`);
    if (!doctorIds.has(shift.doctor_id)) {
      errors.push(`Shift ${id} references unknown doctor_id: ${shift.doctor_id}`);
    }
    if (!facilityIds.has(shift.facility_id)) {
      errors.push(`Shift ${id} references unknown facility_id: ${shift.facility_id}`);
    }
    if (shift.reliever_doctor_id && !doctorIds.has(shift.reliever_doctor_id)) {
      errors.push(`Shift ${id} references unknown reliever_doctor_id: ${shift.reliever_doctor_id}`);
    }
    if (shift.reliever_doctor_id === shift.doctor_id) {
      errors.push(`Shift ${id} lists its own doctor as reliever`);
    }
    if (!HHMM.test(shift.start_time_local) || !HHMM.test(shift.end_time_local)) {
      errors.push(`Shift ${id} has an invalid HH:mm time`);
    }
    if (shift.days_of_week.length === 0 || shift.days_of_week.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) {
      errors.push(`Shift ${id} has invalid days_of_week`);
    }
    if (/TODO/i.test(id)) warnings.push(`Placeholder TODO found on shift ${id}`);
  }

  const senderPhones = new Set<string>();
  for (const sender of params.authorizedSenders) {
    const phone = normalizePakistanPhone(sender.phoneNormalized);
    if (senderPhones.has(phone)) errors.push(`Duplicate authorized sender: ${phone}`);
    senderPhones.add(phone);
    if (!/^92\d{10}$/.test(phone)) {
      warnings.push(`Sender ${phone} does not look like a Pakistani mobile (92XXXXXXXXXX)`);
    }
    if (/0000000/.test(phone)) warnings.push(`Placeholder phone number found on sender ${phone}`);
    for (const facId of sender.allowedFacilityIds ?? []) {
      if (!facilityIds.has(facId)) errors.push(`Sender ${phone} references unknown facility_id: ${facId}`);
    }
    for (const docId of sender.allowedDoctorIds ?? []) {
      if (!doctorIds.has(docId)) errors.push(`Sender ${phone} references unknown doctor_id: ${docId}`);
    }
  }

  return { ok: errors.length === 0, warnings, errors };
}

/** Add or replace one doctor + facility + shift (+ optional sender) and re-validate. */
export function registerGujranwalaClinicSlot(params: {
  state: {
    doctors: DoctorProfile[];
    facilities: FacilityLocation[];
    shifts: ShiftRule[];
    authorizedSenders: AuthorizedSenderRule[];
  };
  doctor: DoctorProfile;
  facility: FacilityLocation;
  shift: ShiftRule;
  authorizedSender?: AuthorizedSenderRule;
}) {
  const { state } = params;
  let authorizedSenders = state.authorizedSenders;
  if (params.authorizedSender) {
    const norm = normalizePakistanPhone(params.authorizedSender.phoneNormalized);
    authorizedSenders = [
      ...authorizedSenders.filter((s) => normalizePakistanPhone(s.phoneNormalized) !== norm),
      { ...params.authorizedSender, phoneNormalized: norm },
    ];
  }

  const updatedState = {
    doctors: [...state.doctors.filter((d) => d.doctor_id !== params.doctor.doctor_id), params.doctor],
    facilities: [...state.facilities.filter((f) => f.facility_id !== params.facility.facility_id), params.facility],
    shifts: [...state.shifts.filter((s) => s.shift_id !== params.shift.shift_id), params.shift],
    authorizedSenders,
  };
  return { updatedState, validation: validateProductionRosterConfig(updatedState) };
}
