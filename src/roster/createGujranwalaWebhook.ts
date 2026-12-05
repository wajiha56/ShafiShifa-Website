import { getKarachiClockParts, ShiftRule } from "./evaluateHourlyRoster";
import { parseClinicWhatsAppCommand } from "./parseClinicWhatsAppCommand";
import { normalizeClinicCommand } from "./normalizeClinicCommand";
import { RosterOverrideStore } from "./RosterOverrideStore";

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
  return /^\s*(DELAY|OFF|RELIEVE|NIGHT|CLEAR)\b/i.test(text) || normalizeClinicCommand(text) !== null;
}

export function createRosterWebhookHandler(params: {
  store: RosterOverrideStore;
  /** Called per message; cache it (see SupabaseRosterDirectory) so edits apply without a deploy. */
  loadConfig: () => Promise<RosterCommandConfig> | RosterCommandConfig;
}) {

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
      await params.store.upsertOverride(ovr);
      return { status: "applied", replyText: action.summary };
    }

    if (action.kind === "clear_override" && action.targetShiftId && action.effectiveDate) {
      const shift = shifts.find((s) => s.shift_id === action.targetShiftId);
      if (!shift) return reject(`Shift ${action.targetShiftId} not found.`);
      if (!facilityAllowed(shift.facility_id)) return reject(`Not authorized to clear shifts at ${shift.facility_id}.`);
      if (!doctorAllowed(shift.doctor_id)) return reject(`Not authorized to clear shift for ${shift.doctor_id}.`);
      await params.store.clearOverride(shift.shift_id, action.effectiveDate);
      return { status: "applied", replyText: action.summary };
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
