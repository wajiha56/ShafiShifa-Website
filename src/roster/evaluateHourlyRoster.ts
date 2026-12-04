export type CoverageMode =
  | "regular"
  | "upcoming_window"
  | "night_early_am"
  | "on_call_fallback";

export type RosterDisplayState =
  | "sitting_now"
  | "arriving_soon"
  | "night_early_am_cover";

export interface DoctorProfile {
  doctor_id: string;
  full_name: string;
  credentials: string[];
  primary_specialty: string;
  secondary_specialties?: string[];
  phone_public: string;
  last_verified_at: string;
  /** Optional visit facts (see src/shared/doctorFields.ts). Never defaulted. */
  fee_pkr?: number | null;
  is_female_doctor?: boolean | null;
  pmdc_verified?: boolean | null;
  pmdc_number?: string | null;
}

export interface FacilityLocation {
  facility_id: string;
  facility_name: string;
  facility_type: "private_clinic" | "private_hospital" | "medical_complex" | "public_hospital";
  city: string;
  area_or_uc: string;
  maps_url: string;
  supports_night_cover: boolean;
  female_staff_available?: boolean | null;
  ground_floor_accessible?: boolean | null;
  queue_mode?: "walk_in" | "token" | null;
  avg_wait_minutes?: number | null;
  /** Optional map pin, used to find the nearest cover when an area has nobody listed. */
  lat?: number | null;
  lng?: number | null;
}

export interface ShiftRule {
  shift_id: string;
  doctor_id: string;
  facility_id: string;
  specialty: string;
  days_of_week: number[]; // 0 = Sun ... 6 = Sat
  start_time_local: string; // "HH:mm"
  end_time_local: string; // "HH:mm"; <= start means the shift crosses midnight
  lookahead_minutes?: number;
  coverage_mode: CoverageMode;
  reliever_doctor_id?: string | null;
}

export interface LiveStatusOverride {
  override_id: string;
  /** Overrides are scoped to one shift occurrence, not to doctor + facility. */
  shift_id: string;
  doctor_id: string;
  facility_id: string;
  /** PKT date on which this shift occurrence STARTED ("YYYY-MM-DD"). */
  effective_date: string;
  status:
    | "sitting_now"
    | "delayed"
    | "early_departure"
    | "off_duty"
    | "relieved";
  delay_minutes?: number;
  status_note?: string;
  /** Set by RELIEVE; falls back to the shift's standing reliever. */
  reliever_doctor_id?: string | null;
  expires_at: string; // ISO-8601 timestamp
  /** Set by the database; drives the "Live updates" stream. */
  updated_at?: string;
}

export interface NightCoverStateInput {
  facilityId: string;
  specialty: string;
  effectiveDate: string; // "YYYY-MM-DD" in Asia/Karachi
  active: boolean;
  window?: { start: string; end: string };
}

export interface EvaluatedRosterCard {
  shift_id: string;
  specialty: string;
  doctor: DoctorProfile;
  facility: FacilityLocation;
  roster_state: RosterDisplayState;
  effective_start_minutes: number;
  effective_end_minutes: number;
  minutes_until_start: number;
  is_delayed: boolean;
  delay_minutes: number;
  is_reliever_covering: boolean;
  relieved_doctor_name?: string;
  status_note?: string;
  /**
   * True only when the clinic desk confirmed this sitting today (a SITTING or DELAYED update over WhatsApp).
   * Without it, "sitting now" only means the usual hours say so: show "Usual hours, call to confirm".
   */
  confirmed_live: boolean;
  /** When that confirmation was sent (ISO), for the badge's "updated 10:42". */
  confirmed_at?: string;
  coverage_mode: CoverageMode;
}

export interface KarachiClockParts {
  dateStr: string;
  dayOfWeek: number;
  hour: number;
  minute: number;
  minutesOfDay: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};
const DAY_MS = 86_400_000;

export function getKarachiClockParts(now: Date): KarachiClockParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const rawHour = Number(get("hour"));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get("minute"));

  return {
    dateStr: `${get("year")}-${get("month")}-${get("day")}`,
    dayOfWeek: WEEKDAY_MAP[get("weekday")] ?? 0,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
  };
}

export function parseHhMmToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function isMinutesWithinWindow(
  currentMinutes: number,
  startMinutes: number,
  endMinutes: number
): boolean {
  if (startMinutes === endMinutes) return true;
  if (startMinutes < endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  }
  // Overnight window crossing midnight (e.g. 22:00 -> 06:00)
  return currentMinutes >= startMinutes || currentMinutes < endMinutes;
}

export function isOvernightShift(shift: ShiftRule): boolean {
  return (
    parseHhMmToMinutes(shift.end_time_local) <=
    parseHhMmToMinutes(shift.start_time_local)
  );
}

/**
 * The occurrence of a shift that a command sent "now" refers to.
 * After midnight, an overnight shift (e.g. 22:00–06:00) still belongs to
 * the previous PKT date, so overrides and expiry are pinned to that date.
 */
export function resolveShiftOccurrence(shift: ShiftRule, now: Date) {
  const clock = getKarachiClockParts(now);
  const end = parseHhMmToMinutes(shift.end_time_local);
  const afterMidnight = isOvernightShift(shift) && clock.minutesOfDay < end;
  const occClock = afterMidnight
    ? getKarachiClockParts(new Date(now.getTime() - DAY_MS))
    : clock;

  const endAbs = end + (isOvernightShift(shift) ? 1440 : 0);
  const dayStartMs = Date.parse(`${occClock.dateStr}T00:00:00+05:00`);
  return {
    effectiveDate: occClock.dateStr,
    dayOfWeek: occClock.dayOfWeek,
    expiresAt: new Date(dayStartMs + endAbs * 60_000).toISOString(),
  };
}

export function overrideKey(shiftId: string, effectiveDate: string): string {
  return `${shiftId}::${effectiveDate}`;
}

export function evaluateHourlyRoster(params: {
  now: Date;
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides?: LiveStatusOverride[];
  nightCoverStates?: NightCoverStateInput[];
}): Record<string, EvaluatedRosterCard[]> {
  const nowMs = params.now.getTime();
  const clock = getKarachiClockParts(params.now);
  // Yesterday / today / tomorrow, so overnight shifts and look-ahead across
  // midnight are both handled.
  const dayClocks = [-1, 0, 1].map((offset) => ({
    offset,
    clock: getKarachiClockParts(new Date(nowMs + offset * DAY_MS)),
  }));

  const doctorMap = new Map(params.doctors.map((d) => [d.doctor_id, d]));
  const facilityMap = new Map(params.facilities.map((f) => [f.facility_id, f]));

  const overrideMap = new Map<string, LiveStatusOverride>();
  for (const ovr of params.overrides ?? []) {
    const expMs = Date.parse(ovr.expires_at);
    if (Number.isNaN(expMs) || expMs <= nowMs) continue;
    overrideMap.set(overrideKey(ovr.shift_id, ovr.effective_date), ovr);
  }

  const nightStateMap = new Map<string, NightCoverStateInput>();
  for (const ns of params.nightCoverStates ?? []) {
    if (ns.effectiveDate === clock.dateStr) {
      nightStateMap.set(`${ns.facilityId}::${ns.specialty.toLowerCase()}`, ns);
    }
  }

  const grouped: Record<string, EvaluatedRosterCard[]> = {};

  for (const shift of params.shifts) {
    const baseDoctor = doctorMap.get(shift.doctor_id);
    const facility = facilityMap.get(shift.facility_id);
    if (!baseDoctor || !facility) continue;

    const specKey = shift.specialty.toLowerCase();
    const rawStart = parseHhMmToMinutes(shift.start_time_local);
    const rawEnd = parseHhMmToMinutes(shift.end_time_local);
    const endAbs = isOvernightShift(shift) ? rawEnd + 1440 : rawEnd;
    const lookahead = shift.lookahead_minutes ?? 180;

    // Returns the doctor on duty for an occurrence, or null if nobody covers.
    const resolveDoctor = (override: LiveStatusOverride | undefined) => {
      const gone =
        override?.status === "off_duty" ||
        override?.status === "early_departure" ||
        override?.status === "relieved";
      if (!gone) return { doctor: baseDoctor, reliever: false };
      const relieverId = override?.reliever_doctor_id ?? shift.reliever_doctor_id;
      const reliever = relieverId ? doctorMap.get(relieverId) : undefined;
      return reliever ? { doctor: reliever, reliever: true } : null;
    };

    let best:
      | { state: RosterDisplayState; until: number; delay: number; override?: LiveStatusOverride; doctor: DoctorProfile; reliever: boolean }
      | null = null;

    for (const { offset, clock: dayClock } of dayClocks) {
      if (!shift.days_of_week.includes(dayClock.dayOfWeek)) continue;
      const override = overrideMap.get(overrideKey(shift.shift_id, dayClock.dateStr));
      const who = resolveDoctor(override);
      if (!who) continue;

      const delay = override?.status === "delayed" ? override.delay_minutes ?? 0 : 0;
      const start = rawStart + delay;
      const nowRel = clock.minutesOfDay - offset * 1440;

      if (nowRel >= start && nowRel < endAbs) {
        best = {
          state: shift.coverage_mode === "night_early_am" ? "night_early_am_cover" : "sitting_now",
          until: 0, delay, override, doctor: who.doctor, reliever: who.reliever,
        };
        break;
      }
      const until = start - nowRel;
      if (until > 0 && until <= lookahead && (!best || until < best.until)) {
        best = { state: "arriving_soon", until, delay, override, doctor: who.doctor, reliever: who.reliever };
      }
    }

    if (!best) {
      // Night / early-morning fallback, driven by NIGHT ON/OFF or facility default.
      const explicitNight = nightStateMap.get(`${shift.facility_id}::${specKey}`);
      const nightWin = explicitNight?.window ?? { start: "00:00", end: "06:00" };
      const withinNight = isMinutesWithinWindow(
        clock.minutesOfDay,
        parseHhMmToMinutes(nightWin.start),
        parseHhMmToMinutes(nightWin.end)
      );
      const nightOn = explicitNight
        ? explicitNight.active && withinNight
        : // Without a NIGHT ON/OFF, only shifts marked as night shifts count as night
          // cover. (Matching on specialty alone listed day doctors whose shift had ended.)
          facility.supports_night_cover && withinNight && shift.coverage_mode === "night_early_am";
      if (nightOn) {
        const override = overrideMap.get(overrideKey(shift.shift_id, clock.dateStr));
        const who = resolveDoctor(override);
        if (who) {
          best = { state: "night_early_am_cover", until: 0, delay: 0, override, doctor: who.doctor, reliever: who.reliever };
        }
      }
    }

    if (!best) continue;

    (grouped[specKey] ??= []).push({
      shift_id: shift.shift_id,
      specialty: specKey,
      doctor: best.doctor,
      facility,
      roster_state: best.state,
      effective_start_minutes: (rawStart + best.delay) % 1440,
      effective_end_minutes: endAbs % 1440,
      minutes_until_start: best.until,
      is_delayed: best.delay > 0,
      delay_minutes: best.delay,
      is_reliever_covering: best.reliever,
      relieved_doctor_name: best.reliever ? baseDoctor.full_name : undefined,
      status_note: best.override?.status_note,
      confirmed_live:
        best.override?.status === "sitting_now" ||
        best.override?.status === "delayed" ||
        (best.reliever && Boolean(best.override)),
      confirmed_at: best.override?.updated_at,
      coverage_mode: shift.coverage_mode,
    });
  }

  const STATE_PRIORITY: Record<RosterDisplayState, number> = {
    sitting_now: 0,
    night_early_am_cover: 1,
    arriving_soon: 2,
  };

  for (const key of Object.keys(grouped)) {
    grouped[key].sort(
      (a, b) =>
        STATE_PRIORITY[a.roster_state] - STATE_PRIORITY[b.roster_state] ||
        a.minutes_until_start - b.minutes_until_start
    );
  }

  return grouped;
}
