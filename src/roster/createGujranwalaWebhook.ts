import { getKarachiClockParts, ShiftRule } from "./evaluateHourlyRoster";
import { parseClinicWhatsAppCommand } from "./parseClinicWhatsAppCommand";
import { normalizeClinicCommand } from "./normalizeClinicCommand";
import { RosterOverrideStore, UndoPoint } from "./RosterOverrideStore";

export interface AuthorizedSenderRule {
  phoneNormalized: string;
  role: "clinic_desk" | "doctor" | "coordinator";
  allowedFacilityIds?: string[];
  allowedDoctorIds?: string[];
}

export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("0092")) return digits.slice(2);
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `92${digits.slice(1)}`;
  return digits;
}

export type WebhookOutcome = {
  /** "applied" | "rejected" | "unauthorized" — the HTTP reply to Meta is always 200. */
  status: "applied" | "rejected" | "unauthorized";
  replyText: string;
};

export interface RosterCommandConfig {
  shifts: ShiftRule[];
  doctorIds: string[];
  authorizedSenders: AuthorizedSenderRule[];
}

/** Commands this handler understands. Use it to route messages from a shared WhatsApp webhook. */
export function isRosterCommand(text: string): boolean {
  // Strict verbs, or an everyday form that names a shift id ("khula shift_x", "shift_x بند").
  return (
    /^\s*(DELAY|OFF|RELIEVE|NIGHT|CLEAR)\b/i.test(text) ||
    parseUndoCommand(text) !== null ||
    normalizeClinicCommand(text) !== null
  );
}

/** How long a desk can take back its last change with "UNDO <shift_id>" (AUDIT-24 / 45). */
export const UNDO_WINDOW_MS = 10 * 60_000;

/** "UNDO shift_x", "wapas shift_x" or "واپس shift_x" → the shift id; anything else → null. */
export function parseUndoCommand(text: string): string | null {
  const m = text.trim().match(/^(undo|wapas|waapas|واپس)\s+([A-Za-z0-9_-]{2,64})\s*$/i);
  return m ? m[2] : null;
}

const undoHint = (shiftId: string) => `\nWrong? Reply UNDO ${shiftId} within 10 min. · غلط ہو تو 10 منٹ میں UNDO ${shiftId} بھیجیں۔`;

export function createRosterWebhookHandler(params: {
  store: RosterOverrideStore;
  /** Called per message; cache it (see SupabaseRosterDirectory) so edits apply without a deploy. */
  loadConfig: () => Promise<RosterCommandConfig> | RosterCommandConfig;
}) {
  /**
   * The state each shift was in before its latest WhatsApp change, so a mistaken tap can be undone.
   * Saved in the store (Supabase table roster_undo_points) so every server instance sees it, and always
   * in memory too, so undo still works on this instance if the table is missing or the database is slow.
   */
  const lastChange = new Map<string, UndoPoint>();
  const remember = async (shiftId: string, effectiveDate: string, now: Date) => {
    const active = await params.store.getActiveOverrides(now);
    const previous = active.find((o) => o.shift_id === shiftId && o.effective_date === effectiveDate) ?? null;
    const point: UndoPoint = { shiftId, effectiveDate, previous, savedAt: now.toISOString() };
    lastChange.set(shiftId, point);
    try {
      await params.store.saveUndoPoint?.(point);
    } catch (err) {
      console.warn("[Shafi Shifa Roster] undo point kept in memory only:", err instanceof Error ? err.message : err);
    }
  };
  const takeUndo = async (shiftId: string): Promise<UndoPoint | null> => {
    const local = lastChange.get(shiftId) ?? null;
    lastChange.delete(shiftId);
    let stored: UndoPoint | null = null;
    try {
      stored = (await params.store.takeUndoPoint?.(shiftId)) ?? null;
    } catch (err) {
      console.warn("[Shafi Shifa Roster] undo point read from memory only:", err instanceof Error ? err.message : err);
    }
    // The newer of the two wins (another instance may have made a later change).
    if (stored && local) return Date.parse(stored.savedAt) >= Date.parse(local.savedAt) ? stored : local;
    return stored ?? local;
  };

  return async function handleIncomingWhatsApp(input: {
    fromPhone: string;
    messageText: string;
    receivedAt?: Date;
  }): Promise<WebhookOutcome> {
    const now = input.receivedAt ?? new Date();
    const config = await params.loadConfig();
    const phone = normalizePakistanPhone(input.fromPhone);
    const sender = config.authorizedSenders.find(
      (s) => normalizePakistanPhone(s.phoneNormalized) === phone
    );
    if (!sender) {
      return {
        status: "unauthorized",
        replyText: "Unauthorized number for Shafi Shifa (شافی شفا) roster updates.",
      };
    }

    const facilityAllowed = (id: string) =>
      !sender.allowedFacilityIds?.length || sender.allowedFacilityIds.includes(id);
    const doctorAllowed = (id: string) =>
      !sender.allowedDoctorIds?.length || sender.allowedDoctorIds.includes(id);
    const reject = (replyText: string): WebhookOutcome => ({ status: "rejected", replyText });

    await params.store.cleanupExpired(now);

    const shifts = config.shifts;

    const undoShiftId = parseUndoCommand(input.messageText);
    if (undoShiftId) {
      const shift = shifts.find((s) => s.shift_id === undoShiftId);
      if (!shift) return reject(`Unknown shift_id "${undoShiftId}".`);
      if (!facilityAllowed(shift.facility_id) || !doctorAllowed(shift.doctor_id)) {
        return reject(`Not authorized to undo changes for ${undoShiftId}.`);
      }
      const last = await takeUndo(undoShiftId);
      if (!last || now.getTime() - Date.parse(last.savedAt) > UNDO_WINDOW_MS) {
        return reject(`Nothing to undo for ${undoShiftId} (only the last change, within 10 minutes).`);
      }
      if (last.previous) await params.store.upsertOverride(last.previous);
      else await params.store.clearOverride(undoShiftId, last.effectiveDate);
      return {
        status: "applied",
        replyText: `Shafi Shifa (شافی شفا): Undone. ${undoShiftId} is back to how it was. · پچھلی تبدیلی واپس ہو گئی۔`,
      };
    }

    const parsed = parseClinicWhatsAppCommand({
      rawMessage: input.messageText,
      shifts,
      knownDoctorIds: config.doctorIds,
      now,
    });
    if (!parsed.ok || !parsed.action) return reject(parsed.error ?? "Invalid roster command.");

    const action = parsed.action;

    if (action.kind === "upsert_override" && action.override) {
      const ovr = action.override;
      if (!facilityAllowed(ovr.facility_id)) return reject(`Not authorized to update facility ${ovr.facility_id}.`);
      if (!doctorAllowed(ovr.doctor_id)) return reject(`Not authorized to update doctor ${ovr.doctor_id}.`);
      await remember(ovr.shift_id, ovr.effective_date, now);
      await params.store.upsertOverride(ovr);
      return { status: "applied", replyText: action.summary + undoHint(ovr.shift_id) };
    }

    if (action.kind === "clear_override" && action.targetShiftId && action.effectiveDate) {
      const shift = shifts.find((s) => s.shift_id === action.targetShiftId);
      if (!shift) return reject(`Shift ${action.targetShiftId} not found.`);
      if (!facilityAllowed(shift.facility_id)) return reject(`Not authorized to clear shifts at ${shift.facility_id}.`);
      if (!doctorAllowed(shift.doctor_id)) return reject(`Not authorized to clear shift for ${shift.doctor_id}.`);
      await remember(shift.shift_id, action.effectiveDate, now);
      await params.store.clearOverride(shift.shift_id, action.effectiveDate);
      return { status: "applied", replyText: action.summary + undoHint(shift.shift_id) };
    }

    if (
      action.kind === "night_cover_toggle" &&
      action.facilityId &&
      action.specialty &&
      typeof action.nightActive === "boolean"
    ) {
      // Night cover is a facility-level switch: doctor-scoped numbers may not flip it.
      if (sender.role === "doctor" || sender.allowedDoctorIds?.length) {
        return reject("Only clinic desk or coordinator numbers can toggle night cover.");
      }
      if (!facilityAllowed(action.facilityId)) {
        return reject(`Not authorized to toggle night cover at ${action.facilityId}.`);
      }
      await params.store.setNightCoverState({
        facilityId: action.facilityId,
        specialty: action.specialty,
        effectiveDate: getKarachiClockParts(now).dateStr,
        active: action.nightActive,
        window: action.nightWindow,
      });
      return { status: "applied", replyText: action.summary };
    }

    return reject("Unsupported command action.");
  };
}
