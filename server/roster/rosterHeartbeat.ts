import { normalizePakistanPhone } from "../../src/roster/createGujranwalaWebhook";
import type { AuthorizedSenderRule } from "../../src/roster/createGujranwalaWebhook";

/**
 * Roster heartbeat. A "sitting now" row is only honest while someone keeps confirming it.
 *   2.5 h after the last confirmation: one WhatsApp message with two buttons to the desk.
 *   3.0 h after the last confirmation: the row expires, so the page shows "Usual hours, call to confirm".
 * Pure logic: storage and WhatsApp sending are passed in, so it is easy to test.
 */
export const NUDGE_AFTER_MS = 150 * 60_000;
export const DECAY_AFTER_MS = 180 * 60_000;
export const EXTEND_MS = 2 * 60 * 60_000;

export const HB_EXTEND = "HB_EXTEND_2H";
export const HB_CLOSE = "HB_CLOSE_NOW";

export type DecayReason = "heartbeat_timeout" | "doorstep_mismatch" | "closed_by_desk";

export interface LiveOverrideRow {
  override_id: string;
  shift_id: string;
  doctor_id: string;
  facility_id: string;
  updated_at: string;
  expires_at: string;
  nudge_sent_at: string | null;
  confirmed_by_phone: string | null;
}

export interface HeartbeatStoreAdapter {
  /** Rows with status sitting_now that have not expired. */
  listLiveOverrides(now: Date): Promise<LiveOverrideRow[]>;
  getOverride(overrideId: string): Promise<LiveOverrideRow | null>;
  markNudged(overrideId: string, at: Date): Promise<void>;
  /** Ends the live state now (expires_at = at) and records why. */
  decay(overrideId: string, reason: DecayReason, at: Date): Promise<void>;
  /** Counts as a fresh confirmation: updated_at = at, nudge cleared, expires_at at least `until`. */
  extend(overrideId: string, until: Date, at: Date): Promise<void>;
  authorizedSenders(): Promise<AuthorizedSenderRule[]>;
}

export interface HeartbeatButton {
  id: string;
  title: string;
}

export type SendButtons = (toPhone: string, body: string, buttons: HeartbeatButton[]) => Promise<void>;

export interface HeartbeatTickResult {
  nudged: string[];
  decayed: string[];
  skipped: string[];
  failed: string[];
}

const ageMs = (row: LiveOverrideRow, now: Date) => now.getTime() - Date.parse(row.updated_at);

/** Who may answer for this row: the number that set it, else desk or doctor numbers scoped to it. */
export function heartbeatRecipients(row: LiveOverrideRow, senders: AuthorizedSenderRule[]): string[] {
  if (row.confirmed_by_phone) return [normalizePakistanPhone(row.confirmed_by_phone)];
  return senders
    .filter(
      (s) =>
        s.allowedFacilityIds?.includes(row.facility_id) ||
        (s.role === "doctor" && s.allowedDoctorIds?.includes(row.doctor_id))
    )
    .map((s) => normalizePakistanPhone(s.phoneNormalized))
    .filter((p, i, all) => p && all.indexOf(p) === i);
}

export function mayAnswerFor(row: LiveOverrideRow, phone: string, senders: AuthorizedSenderRule[]): boolean {
  const p = normalizePakistanPhone(phone);
  if (row.confirmed_by_phone && normalizePakistanPhone(row.confirmed_by_phone) === p) return true;
  const s = senders.find((x) => normalizePakistanPhone(x.phoneNormalized) === p);
  if (!s) return false;
  const facilityOk = !s.allowedFacilityIds?.length || s.allowedFacilityIds.includes(row.facility_id);
  const doctorOk = !s.allowedDoctorIds?.length || s.allowedDoctorIds.includes(row.doctor_id);
  return facilityOk && doctorOk;
}

export function heartbeatMessage(row: LiveOverrideRow, doctorName?: string): { body: string; buttons: HeartbeatButton[] } {
  const who = doctorName || row.doctor_id;
  return {
    body:
      `Shafi Shifa (شافی شفا): is ${who} still sitting (shift ${row.shift_id})? ` +
      `Without an answer the page will say "Usual hours, call to confirm" in 30 minutes.\n` +
      `کیا ${who} ابھی بھی بیٹھے ہیں؟`,
    buttons: [
      { id: `${HB_EXTEND}:${row.override_id}`, title: "Yes, 2 more hours" },
      { id: `${HB_CLOSE}:${row.override_id}`, title: "No, closed now" },
    ],
  };
}

/** One pass. Run it every 5 to 15 minutes (POST /api/roster/heartbeat/tick). */
export async function runHeartbeatTick(params: {
  store: HeartbeatStoreAdapter;
  sendButtons: SendButtons;
  now?: Date;
  doctorName?: (doctorId: string) => string | undefined;
}): Promise<HeartbeatTickResult> {
  const now = params.now ?? new Date();
  const out: HeartbeatTickResult = { nudged: [], decayed: [], skipped: [], failed: [] };
  const rows = await params.store.listLiveOverrides(now);
  let senders: AuthorizedSenderRule[] | null = null;

  for (const row of rows) {
    const age = ageMs(row, now);
    if (!Number.isFinite(age)) {
      out.skipped.push(row.override_id);
      continue;
    }
    try {
      if (age >= DECAY_AFTER_MS) {
        await params.store.decay(row.override_id, "heartbeat_timeout", now);
        out.decayed.push(row.override_id);
      } else if (age >= NUDGE_AFTER_MS && !row.nudge_sent_at) {
        senders ??= await params.store.authorizedSenders();
        const to = heartbeatRecipients(row, senders);
        if (to.length === 0) {
          out.skipped.push(row.override_id);
          continue;
        }
        const msg = heartbeatMessage(row, params.doctorName?.(row.doctor_id));
        // Mark first: a crash after sending must not send the question twice.
        await params.store.markNudged(row.override_id, now);
        await Promise.all(to.map((phone) => params.sendButtons(phone, msg.body, msg.buttons)));
        out.nudged.push(row.override_id);
      } else {
        out.skipped.push(row.override_id);
      }
    } catch (err) {
      console.error(`[Shafi Shifa Heartbeat] ${row.override_id} failed`, err);
      out.failed.push(row.override_id);
    }
  }
  return out;
}

export function parseHeartbeatButton(id: string): { action: "extend" | "close"; overrideId: string } | null {
  const m = /^(HB_EXTEND_2H|HB_CLOSE_NOW):([A-Za-z0-9_-]{1,80})$/.exec(id.trim());
  if (!m) return null;
  return { action: m[1] === HB_EXTEND ? "extend" : "close", overrideId: m[2] };
}

/** Handles one tap on the heartbeat buttons. Returns the reply text, or null when the id is not ours. */
export async function handleHeartbeatButton(params: {
  store: HeartbeatStoreAdapter;
  fromPhone: string;
  buttonId: string;
  now?: Date;
}): Promise<string | null> {
  const parsed = parseHeartbeatButton(params.buttonId);
  if (!parsed) return null;
  const now = params.now ?? new Date();
  const row = await params.store.getOverride(parsed.overrideId);
  if (!row) return "This sitting has already ended. Send a new update if the doctor is sitting.";
  if (!mayAnswerFor(row, params.fromPhone, await params.store.authorizedSenders())) {
    return "Unauthorized number for Shafi Shifa (شافی شفا) roster updates.";
  }
  if (parsed.action === "extend") {
    const until = new Date(Math.max(Date.parse(row.expires_at) || 0, now.getTime() + EXTEND_MS));
    await params.store.extend(row.override_id, until, now);
    return "Thank you. The page keeps showing the doctor as sitting for 2 more hours.";
  }
  await params.store.decay(row.override_id, "closed_by_desk", now);
  return 'Thank you. The page now says "Usual hours, call to confirm".';
}
