import {
  DoctorProfile,
  FacilityLocation,
  getKarachiClockParts,
  isOvernightShift,
  LiveStatusOverride,
  overrideKey,
  parseHhMmToMinutes,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { MANDATORY_24X7_DEPARTMENTS } from "./specialtyLabels";

/**
 * 24x7 relay: for each mandatory department, which consultant (at which hospital)
 * covers each part of the coming hours, and where nobody does.
 */

const DAY_MS = 86_400_000;
const SLOT_MIN = 15;

export interface CoverSegment {
  startMs: number;
  endMs: number;
  /** null = a gap: nobody covering this department. */
  doctor: DoctorProfile | null;
  facility: FacilityLocation | null;
  shiftId: string | null;
}

export interface DepartmentRelay {
  specialty: string;
  segments: CoverSegment[];
  /** Who covers right now (first segment), or null if this is a gap. */
  now: CoverSegment;
  /** The next change of hands (or end of a gap), if any within the window. */
  next: CoverSegment | null;
  gapMinutes: number;
  fullyCovered: boolean;
}

interface Directory {
  shifts: ShiftRule[];
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  overrides?: LiveStatusOverride[];
}

/** The consultant actually covering `shift` at time `t`, honouring OFF / RELIEVE / DELAY. */
function coverAt(shift: ShiftRule, t: number, dir: Directory, ov: Map<string, LiveStatusOverride>) {
  const clock = getKarachiClockParts(new Date(t));
  const start = parseHhMmToMinutes(shift.start_time_local);
  const end = parseHhMmToMinutes(shift.end_time_local) + (isOvernightShift(shift) ? 1440 : 0);

  for (const offset of [-1, 0]) {
    const day = getKarachiClockParts(new Date(t + offset * DAY_MS));
    if (!shift.days_of_week.includes(day.dayOfWeek)) continue;
    const rel = clock.minutesOfDay - offset * 1440;
    const o = ov.get(overrideKey(shift.shift_id, day.dateStr));
    const delay = o && o.status === "delayed" && Date.parse(o.expires_at) > t ? o.delay_minutes ?? 0 : 0;
    if (rel < start + delay || rel >= end) continue;

    const gone =
      o && Date.parse(o.expires_at) > t && (o.status === "off_duty" || o.status === "early_departure" || o.status === "relieved");
    const doctorId = gone ? o?.reliever_doctor_id ?? shift.reliever_doctor_id ?? null : shift.doctor_id;
    const doctor = doctorId ? dir.doctors.find((d) => d.doctor_id === doctorId) ?? null : null;
    if (!doctor) return null;
    return { doctor, facility: dir.facilities.find((f) => f.facility_id === shift.facility_id) ?? null, shiftId: shift.shift_id };
  }
  return null;
}

export function buildDepartmentRelay(
  specialty: string,
  from: Date,
  dir: Directory,
  hours = 24
): DepartmentRelay {
  const startMs = Math.floor(from.getTime() / (SLOT_MIN * 60_000)) * SLOT_MIN * 60_000;
  const endMs = startMs + hours * 3_600_000;
  const shifts = dir.shifts.filter((s) => s.specialty.toLowerCase() === specialty);
  const ov = new Map((dir.overrides ?? []).map((o) => [overrideKey(o.shift_id, o.effective_date), o]));

  const segments: CoverSegment[] = [];
  for (let t = startMs; t < endMs; t += SLOT_MIN * 60_000) {
    // If several consultants overlap, keep the one already covering (no needless hand-overs).
    const prev = segments[segments.length - 1];
    let pick = null as ReturnType<typeof coverAt>;
    for (const s of shifts) {
      const c = coverAt(s, t, dir, ov);
      if (!c) continue;
      if (!pick || (prev && prev.shiftId === c.shiftId)) pick = c;
    }
    const sameAsPrev = prev && (pick ? prev.shiftId === pick.shiftId && prev.doctor?.doctor_id === pick.doctor.doctor_id : prev.doctor === null);
    if (sameAsPrev) prev.endMs = t + SLOT_MIN * 60_000;
    else
      segments.push({
        startMs: t,
        endMs: t + SLOT_MIN * 60_000,
        doctor: pick?.doctor ?? null,
        facility: pick?.facility ?? null,
        shiftId: pick?.shiftId ?? null,
      });
  }

  const gapMinutes = segments.filter((s) => !s.doctor).reduce((m, s) => m + (s.endMs - s.startMs) / 60_000, 0);
  return {
    specialty,
    segments,
    now: segments[0],
    next: segments[1] ?? null,
    gapMinutes,
    fullyCovered: gapMinutes === 0,
  };
}

/** Relay boards for every mandatory 24x7 department, for the next `hours`. */
export function buildMandatoryRelays(from: Date, dir: Directory, hours = 24): DepartmentRelay[] {
  return MANDATORY_24X7_DEPARTMENTS.map((s) => buildDepartmentRelay(s, from, dir, hours));
}
