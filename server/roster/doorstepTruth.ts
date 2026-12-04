import { createHmac } from "node:crypto";
import type { HeartbeatStoreAdapter } from "./rosterHeartbeat";

/**
 * Doorstep truth, server side. A patient's phone answers "Was the doctor there?" 25+ minutes after a
 * Call or Directions tap (src/lib/doorstepTruth.ts). Two different phones saying "closed" within
 * 60 minutes end that sitting's live state, so everyone sees "Usual hours, call to confirm".
 */
export const MIN_ANSWER_DELAY_MS = 24 * 60_000; // the phone asks at 25 min; 1 min slack for clock drift
export const MAX_ANSWER_DELAY_MS = 12 * 60 * 60_000;
export const FUTURE_SLACK_MS = 5 * 60_000;
export const MISMATCH_WINDOW_MS = 60 * 60_000;
export const MISMATCH_THRESHOLD = 2;

export type DoorstepOutcome = "open_confirmed" | "closed_mismatch";

export interface DoorstepReportInput {
  intentId: string;
  shiftId: string;
  doctorId: string;
  facilityId: string;
  outcome: DoorstepOutcome;
  reporterId: string;
  tappedAt: string;
  answeredAt: string;
}

export interface StoredDoorstepReport {
  intent_id: string;
  shift_id: string;
  doctor_id: string;
  facility_id: string;
  effective_date: string;
  outcome: DoorstepOutcome;
  reporter_hash: string;
  tapped_at: string;
  answered_at: string;
}

export interface DoorstepAuditStore {
  /** "duplicate" when this intent id, or this phone for this sitting, was already counted. */
  insertReport(r: StoredDoorstepReport): Promise<"inserted" | "duplicate">;
  /** Distinct reporter hashes that said closed for this shift since `since`. */
  countDistinctClosers(shiftId: string, since: Date): Promise<number>;
  awardPoint(reporterHash: string): Promise<void>;
  /** The live (sitting_now, unexpired) override for this shift, if any. */
  findLiveOverrideId(shiftId: string, now: Date): Promise<string | null>;
}

const ID = /^[A-Za-z0-9_-]{1,80}$/;
const INTENT = /^[A-Za-z0-9-]{8,64}$/;
const REPORTER = /^[A-Za-z0-9-]{8,64}$/;

export type ValidationResult =
  | { ok: true; value: DoorstepReportInput; tapped: Date; answered: Date }
  | { ok: false; error: string };

export function validateDoorstepReport(body: unknown, now: Date = new Date()): ValidationResult {
  const b = (body ?? {}) as Record<string, unknown>;
  const str = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
  const v: DoorstepReportInput = {
    intentId: str("intentId"),
    shiftId: str("shiftId"),
    doctorId: str("doctorId"),
    facilityId: str("facilityId"),
    outcome: str("outcome") as DoorstepOutcome,
    reporterId: str("reporterId"),
    tappedAt: str("tappedAt"),
    answeredAt: str("answeredAt"),
  };
  if (!INTENT.test(v.intentId)) return { ok: false, error: "intentId is missing or malformed" };
  if (!REPORTER.test(v.reporterId)) return { ok: false, error: "reporterId is missing or malformed" };
  if (![v.shiftId, v.doctorId, v.facilityId].every((x) => ID.test(x))) return { ok: false, error: "shiftId, doctorId and facilityId are required" };
  if (v.outcome !== "open_confirmed" && v.outcome !== "closed_mismatch") return { ok: false, error: "outcome must be open_confirmed or closed_mismatch" };
  const tapped = new Date(v.tappedAt);
  const answered = new Date(v.answeredAt);
  if (Number.isNaN(tapped.getTime()) || Number.isNaN(answered.getTime())) return { ok: false, error: "tappedAt and answeredAt must be ISO times" };
  const gap = answered.getTime() - tapped.getTime();
  if (gap < MIN_ANSWER_DELAY_MS) return { ok: false, error: "answered too soon after the tap (25 minutes)" };
  if (gap > MAX_ANSWER_DELAY_MS) return { ok: false, error: "answered too long after the tap" };
  if (answered.getTime() > now.getTime() + FUTURE_SLACK_MS) return { ok: false, error: "answeredAt is in the future" };
  return { ok: true, value: v, tapped, answered };
}

/** HMAC-SHA256 of the phone's random id. The raw id is never stored. */
export function hashReporter(reporterId: string, salt: string): string {
  return createHmac("sha256", salt || "shafishifa-doorstep").update(reporterId).digest("hex");
}

/** Pakistan date (UTC+5, no DST) of the tap: the sitting the answer belongs to. */
export function karachiDate(d: Date): string {
  return new Date(d.getTime() + 5 * 60 * 60_000).toISOString().slice(0, 10);
}

export interface DoorstepOutcomeResult {
  status: "accepted" | "duplicate";
  downgraded: boolean;
}

export async function recordDoorstepReport(params: {
  input: DoorstepReportInput;
  tapped: Date;
  answered: Date;
  audit: DoorstepAuditStore;
  heartbeat: Pick<HeartbeatStoreAdapter, "decay">;
  salt: string;
  now?: Date;
}): Promise<DoorstepOutcomeResult> {
  const now = params.now ?? new Date();
  const { input } = params;
  const reporter_hash = hashReporter(input.reporterId, params.salt);
  const inserted = await params.audit.insertReport({
    intent_id: input.intentId,
    shift_id: input.shiftId,
    doctor_id: input.doctorId,
    facility_id: input.facilityId,
    effective_date: karachiDate(params.tapped),
    outcome: input.outcome,
    reporter_hash,
    tapped_at: params.tapped.toISOString(),
    answered_at: params.answered.toISOString(),
  });
  if (inserted === "duplicate") return { status: "duplicate", downgraded: false };
  await params.audit.awardPoint(reporter_hash);

  let downgraded = false;
  if (input.outcome === "closed_mismatch") {
    const closers = await params.audit.countDistinctClosers(input.shiftId, new Date(now.getTime() - MISMATCH_WINDOW_MS));
    if (closers >= MISMATCH_THRESHOLD) {
      const live = await params.audit.findLiveOverrideId(input.shiftId, now);
      if (live) {
        await params.heartbeat.decay(live, "doorstep_mismatch", now);
        downgraded = true;
      }
    }
  }
  return { status: "accepted", downgraded };
}
