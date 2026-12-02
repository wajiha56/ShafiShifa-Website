import type { EvaluatedRosterCard } from "./evaluateHourlyRoster";
import { MANDATORY_24X7_DEPARTMENTS, SHAFI_SHIFA_40_DEPARTMENTS, specialtyLabel } from "./specialtyLabels";

/**
 * Emergency plus the 40 departments. The channel always shows these, even when nobody is on duty, so viewers
 * can see a gap honestly instead of assuming cover exists. Order = screen order.
 */
export const TV_PINNED_SPECIALTIES: readonly string[] = [
  ...MANDATORY_24X7_DEPARTMENTS, // the 24/7 departments come first
  ...SHAFI_SHIFA_40_DEPARTMENTS.filter((d) => !(MANDATORY_24X7_DEPARTMENTS as readonly string[]).includes(d)),
];

/** Shorter English names so tile headers fit on one line at TV size. */
const TV_SHORT_LABELS: Record<string, string> = {
  general_medicine: "General physician",
  pulmonology: "Chest & lungs",
  endocrinology: "Sugar & hormones",
  rheumatology: "Joint pain",
  palliative_care: "Comfort care",
  cardiac_surgery: "Heart operations",
  neurosurgery: "Brain & spine ops",
  plastic_surgery: "Burns & plastic",
  urology: "Stones & urine",
  gynecology: "Women & pregnancy",
  anesthesiology: "Anaesthesia",
  colorectal_surgery: "Piles & bowel",
  surgical_oncology: "Cancer operations",
  pediatric_surgery: "Children's ops",
  nephrology: "Kidneys & dialysis",
  bariatric_surgery: "Weight-loss surgery",
  hand_surgery: "Hand surgery",
  trauma_surgery: "Accidents & injuries",
  oral_maxillofacial: "Teeth & jaw",
  general_surgery: "Surgery",
};

export function tvSpecialtyLabel(key: string): string {
  return TV_SHORT_LABELS[key] ?? specialtyLabel(key, "en");
}

export type TvTileState = "on_duty" | "arriving" | "none";

export interface TvTile {
  specialty: string;
  state: TvTileState;
  /** The doctor to show: on duty first, else the soonest arrival. */
  card?: EvaluatedRosterCard;
  /** How many more doctors of this specialty are on duty or arriving. */
  moreCount: number;
}

export interface TvPage {
  index: number;
  tiles: TvTile[];
}

const rank = (c: EvaluatedRosterCard) =>
  c.roster_state === "arriving_soon" ? 1000 + c.minutes_until_start : c.is_delayed ? 1 : 0;

export function buildTvTiles(
  cards: EvaluatedRosterCard[],
  pinned: readonly string[] = TV_PINNED_SPECIALTIES
): TvTile[] {
  const bySpecialty = new Map<string, EvaluatedRosterCard[]>();
  for (const c of cards) {
    if (!bySpecialty.has(c.specialty)) bySpecialty.set(c.specialty, []);
    bySpecialty.get(c.specialty)!.push(c);
  }

  const extra = [...bySpecialty.keys()]
    .filter((s) => !pinned.includes(s))
    .sort((a, b) => specialtyLabel(a, "en").localeCompare(specialtyLabel(b, "en")));

  return [...pinned, ...extra].map((specialty) => {
    // Listed by availability and time only: never by payment or popularity.
    const list = (bySpecialty.get(specialty) ?? []).slice().sort(
      (a, b) => rank(a) - rank(b) || a.doctor.full_name.localeCompare(b.doctor.full_name)
    );
    const card = list[0];
    return {
      specialty,
      state: !card ? "none" : card.roster_state === "arriving_soon" ? "arriving" : "on_duty",
      card,
      moreCount: Math.max(0, list.length - 1),
    };
  });
}

export function paginateTvTiles(tiles: TvTile[], perPage = 9): TvPage[] {
  const pages: TvPage[] = [];
  for (let i = 0; i < tiles.length; i += perPage) {
    pages.push({ index: pages.length, tiles: tiles.slice(i, i + perPage) });
  }
  return pages.length ? pages : [{ index: 0, tiles: [] }];
}

export function coverageSummary(tiles: TvTile[]) {
  return {
    covered: tiles.filter((t) => t.state === "on_duty").length,
    arriving: tiles.filter((t) => t.state === "arriving").length,
    gaps: tiles.filter((t) => t.state === "none").length,
    total: tiles.length,
  };
}
