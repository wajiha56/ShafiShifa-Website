import {
  DoctorProfile,
  EvaluatedRosterCard,
  FacilityLocation,
  LiveStatusOverride,
  RosterDisplayState,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { medicalLabel, SHAFI_SHIFA_40_DEPARTMENTS, specialtyLabel } from "./specialtyLabels";

export interface LiveCityArea {
  area: string;
  cards: EvaluatedRosterCard[];
}

export interface LiveCityStats {
  onDutyNow: number; // sitting_now + night_early_am_cover
  arrivingSoon: number;
  lateOrReplaced: number;
  areas: number;
}

export interface LiveFeedItem {
  id: string;
  at: string; // ISO timestamp
  doctorName: string;
  area: string;
  kind: "delayed" | "off" | "relieved" | "sitting";
  delayMinutes?: number;
  coveringDoctorName?: string;
}

export interface LiveCityFilter {
  search?: string;
  specialty?: string | null;
  area?: string | null;
  onlyNow?: boolean;
  /** Roster specialties that everyday words point to (resolveClinicalAliases), e.g. "dil" → cardiology. */
  aliasSpecialties?: string[];
}

const STATE_PRIORITY: Record<RosterDisplayState, number> = {
  sitting_now: 0,
  night_early_am_cover: 1,
  arriving_soon: 2,
};

/** Flattens the engine's specialty groups and applies the page's filters. */
export function filterRosterCards(
  grouped: Record<string, EvaluatedRosterCard[]>,
  filter: LiveCityFilter = {}
): EvaluatedRosterCard[] {
  const q = (filter.search ?? "").trim().toLowerCase();
  return Object.values(grouped)
    .flat()
    .filter((c) => !filter.specialty || c.specialty === filter.specialty)
    .filter((c) => !filter.area || c.facility.area_or_uc === filter.area)
    .filter((c) => !filter.onlyNow || c.roster_state !== "arriving_soon")
    .filter((c) => {
      if (!q) return true;
      if (filter.aliasSpecialties?.includes(c.specialty)) return true;
      const hay = [
        c.doctor.full_name,
        c.facility.facility_name,
        c.facility.area_or_uc,
        specialtyLabel(c.specialty, "en"),
        specialtyLabel(c.specialty, "ur"),
        medicalLabel(c.specialty, "en"),
        medicalLabel(c.specialty, "ur"),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
}

export function groupCardsByArea(cards: EvaluatedRosterCard[]): LiveCityArea[] {
  const byArea = new Map<string, EvaluatedRosterCard[]>();
  for (const card of cards) {
    const key = card.facility.area_or_uc || "Other";
    if (!byArea.has(key)) byArea.set(key, []);
    byArea.get(key)!.push(card);
  }
  return [...byArea.entries()]
    .map(([area, list]) => ({
      area,
      cards: list.sort(
        (a, b) =>
          STATE_PRIORITY[a.roster_state] - STATE_PRIORITY[b.roster_state] ||
          a.minutes_until_start - b.minutes_until_start ||
          a.doctor.full_name.localeCompare(b.doctor.full_name)
      ),
    }))
    .sort((a, b) => b.cards.length - a.cards.length || a.area.localeCompare(b.area));
}

export function computeLiveCityStats(cards: EvaluatedRosterCard[]): LiveCityStats {
  return {
    onDutyNow: cards.filter((c) => c.roster_state !== "arriving_soon").length,
    arrivingSoon: cards.filter((c) => c.roster_state === "arriving_soon").length,
    lateOrReplaced: cards.filter((c) => c.is_delayed || c.is_reliever_covering).length,
    areas: new Set(cards.map((c) => c.facility.area_or_uc)).size,
  };
}

/**
 * The "Live updates" stream: today's active overrides, newest first.
 * status_note is deliberately never shown here.
 */
export function buildLiveFeed(params: {
  overrides: LiveStatusOverride[];
  shifts: ShiftRule[];
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  limit?: number;
}): LiveFeedItem[] {
  const doctorMap = new Map(params.doctors.map((d) => [d.doctor_id, d]));
  const facilityMap = new Map(params.facilities.map((f) => [f.facility_id, f]));
  const shiftMap = new Map(params.shifts.map((s) => [s.shift_id, s]));

  const items: LiveFeedItem[] = [];
  for (const o of params.overrides) {
    const doctor = doctorMap.get(o.doctor_id);
    const facility = facilityMap.get(o.facility_id);
    if (!doctor || !facility) continue;
    const at = o.updated_at ?? o.expires_at;
    const base = { id: o.override_id, at, doctorName: doctor.full_name, area: facility.area_or_uc };

    if (o.status === "delayed") {
      items.push({ ...base, kind: "delayed", delayMinutes: o.delay_minutes ?? 0 });
    } else if (o.status === "sitting_now") {
      items.push({ ...base, kind: "sitting" });
    } else {
      const relieverId =
        o.reliever_doctor_id ?? shiftMap.get(o.shift_id)?.reliever_doctor_id ?? null;
      const reliever = relieverId ? doctorMap.get(relieverId) : undefined;
      items.push({
        ...base,
        kind: o.status === "relieved" ? "relieved" : "off",
        coveringDoctorName: reliever?.full_name,
      });
    }
  }

  return items
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, params.limit ?? 12);
}

// ------------------------------------------------------------------ views


export interface LiveDepartmentGroup {
  specialty: string;
  cards: EvaluatedRosterCard[];
}

const DEPT_ORDER = new Map<string, number>(
  ["emergency_night", ...SHAFI_SHIFA_40_DEPARTMENTS].map((k, i) => [k, i])
);

const byAvailability = (a: EvaluatedRosterCard, b: EvaluatedRosterCard) =>
  STATE_PRIORITY[a.roster_state] - STATE_PRIORITY[b.roster_state] ||
  a.minutes_until_start - b.minutes_until_start ||
  a.doctor.full_name.localeCompare(b.doctor.full_name);

/** Departmental view: one group per department, Emergency first, then the chart order. */
export function groupCardsByDepartment(cards: EvaluatedRosterCard[]): LiveDepartmentGroup[] {
  const map = new Map<string, EvaluatedRosterCard[]>();
  for (const c of cards) {
    if (!map.has(c.specialty)) map.set(c.specialty, []);
    map.get(c.specialty)!.push(c);
  }
  return [...map.entries()]
    .map(([specialty, list]) => ({ specialty, cards: list.sort(byAvailability) }))
    .sort(
      (a, b) =>
        (DEPT_ORDER.get(a.specialty) ?? 999) - (DEPT_ORDER.get(b.specialty) ?? 999) ||
        a.specialty.localeCompare(b.specialty)
    );
}

/** Consultant view: every consultant, on duty first, then soonest arrival. */
export function listConsultants(cards: EvaluatedRosterCard[]): EvaluatedRosterCard[] {
  return cards.slice().sort(byAvailability);
}

export interface EmergencyCover {
  /** Emergency / night consultants covering right now. */
  now: EvaluatedRosterCard[];
  /** If nobody is covering now: the next emergency consultant arriving. */
  next: EvaluatedRosterCard | null;
}

/**
 * Who covers emergencies right now. Counts the Emergency department and anyone
 * on a night / early-morning cover shift, so late hours are covered too.
 */
export function findEmergencyCover(cards: EvaluatedRosterCard[]): EmergencyCover {
  const isEmergency = (c: EvaluatedRosterCard) =>
    c.specialty === "emergency_night" || c.roster_state === "night_early_am_cover";
  const now = cards.filter((c) => isEmergency(c) && c.roster_state !== "arriving_soon").sort(byAvailability);
  const next =
    now.length > 0
      ? null
      : cards
          .filter((c) => c.specialty === "emergency_night" && c.roster_state === "arriving_soon")
          .sort(byAvailability)[0] ?? null;
  return { now, next };
}
