import {
  getKarachiClockParts,
  LiveStatusOverride,
  parseHhMmToMinutes,
  resolveShiftOccurrence,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { normalizeClinicCommand } from "./normalizeClinicCommand";

export interface ParsedWhatsAppAction {
  kind: "upsert_override" | "clear_override" | "night_cover_toggle";
  summary: string;
  override?: LiveStatusOverride;
  targetShiftId?: string;
  effectiveDate?: string;
  facilityId?: string;
  specialty?: string;
  nightActive?: boolean;
  nightWindow?: { start: string; end: string };
}

export interface ParseCommandResult {
  ok: boolean;
  action?: ParsedWhatsAppAction;
  error?: string;
}

const BRAND = "Shafi Shifa (شافی شفا)";
const SUPPORTED =
  "Supported: DELAY, OFF, RELIEVE, NIGHT ON/OFF, CLEAR, UNDO. Everyday words work too, with the shift id: khula/کھلا, band/بند, late/تاخیر 30, namaz/نماز.";

export function parseClinicWhatsAppCommand(params: {
  rawMessage: string;
  shifts: ShiftRule[];
  /** If given, RELIEVE rejects reliever IDs that are not on the roster. */
  knownDoctorIds?: string[];
  now?: Date;
  overrideIdFactory?: () => string;
}): ParseCommandResult {
  const now = params.now ?? new Date();
  const clock = getKarachiClockParts(now);
  // Everyday English, Roman Urdu and Urdu forms become the strict grammar below (AUDIT-37).
  const trimmed = (normalizeClinicCommand(params.rawMessage) ?? params.rawMessage).trim();
  if (!trimmed) return { ok: false, error: "Empty WhatsApp command." };

  const tokens = trimmed.split(/\s+/);
  const verb = tokens[0].toUpperCase();
  const makeId =
    params.overrideIdFactory ??
    (() => `ovr_${clock.dateStr.replaceAll("-", "")}_${now.getTime()}`);

  if (verb === "NIGHT") {
    const toggle = (tokens[1] ?? "").toUpperCase();
    const facilityId = tokens[2] ?? "";
    const specialty = (tokens[3] ?? "").toLowerCase();
    const windowRaw = tokens[4] ?? "";

    if ((toggle !== "ON" && toggle !== "OFF") || !facilityId || !specialty) {
      return {
        ok: false,
        error:
          "Usage: NIGHT ON <facility_id> <specialty> [00:00-06:00] or NIGHT OFF <facility_id> <specialty>",
      };
    }

    let nightWindow: { start: string; end: string } | undefined;
    if (windowRaw) {
      if (!/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(windowRaw)) {
        return { ok: false, error: "Night window must look like 00:00-06:00." };
      }
      const [start, end] = windowRaw.split("-");
      nightWindow = { start, end };
    }

    return {
      ok: true,
      action: {
        kind: "night_cover_toggle",
        facilityId,
        specialty,
        nightActive: toggle === "ON",
        nightWindow,
        summary: `${BRAND}: NIGHT ${toggle} for ${specialty} at ${facilityId} (${clock.dateStr}).`,
      },
    };
  }

  if (!["CLEAR", "DELAY", "OFF", "RELIEVE"].includes(verb)) {
    return { ok: false, error: `Unknown command "${verb}". ${SUPPORTED}` };
  }

  const shiftId = tokens[1] ?? "";
  const shift = params.shifts.find((s) => s.shift_id === shiftId);
  if (!shift) {
    return { ok: false, error: `Unknown shift_id "${shiftId}". ${SUPPORTED}` };
  }

  const occ = resolveShiftOccurrence(shift, now);
  const base = {
    shift_id: shift.shift_id,
    doctor_id: shift.doctor_id,
    facility_id: shift.facility_id,
    effective_date: occ.effectiveDate,
    expires_at: occ.expiresAt,
  };

  if (verb === "CLEAR") {
    return {
      ok: true,
      action: {
        kind: "clear_override",
        targetShiftId: shift.shift_id,
        effectiveDate: occ.effectiveDate,
        summary: `${BRAND}: Cleared status override for ${shift.shift_id}.`,
      },
    };
  }

  if (verb === "DELAY") {
    const timingArg = tokens[2] ?? "";
    const note = tokens.slice(3).join(" ").trim() || undefined;
    let delayMinutes: number;

    const plusMatch = timingArg.match(/^\+(\d+)m$/i);
    const hhmmMatch = timingArg.match(/^(\d{1,2}):(\d{2})$/);

    if (plusMatch) {
      delayMinutes = Number(plusMatch[1]);
    } else if (hhmmMatch) {
      const expected = Number(hhmmMatch[1]) * 60 + Number(hhmmMatch[2]);
      delayMinutes = expected - parseHhMmToMinutes(shift.start_time_local);
      if (delayMinutes < 0) delayMinutes += 1440; // e.g. 22:00 shift, arriving 00:30
    } else {
      return {
        ok: false,
        error: "Usage: DELAY <shift_id> +30m [note] or DELAY <shift_id> HH:mm [note]",
      };
    }

    if (delayMinutes < 1 || delayMinutes > 480) {
      return { ok: false, error: "Delay minutes must be between 1 and 480 minutes." };
    }

    return {
      ok: true,
      action: {
        kind: "upsert_override",
        override: { override_id: makeId(), ...base, status: "delayed", delay_minutes: delayMinutes, status_note: note },
        summary: `${BRAND}: Marked ${shift.shift_id} delayed by +${delayMinutes}m.`,
      },
    };
  }

  if (verb === "OFF") {
    const reason = tokens.slice(2).join(" ").trim() || "Marked off duty";
    return {
      ok: true,
      action: {
        kind: "upsert_override",
        override: { override_id: makeId(), ...base, status: "off_duty", delay_minutes: 0, status_note: reason },
        summary: `${BRAND}: Marked ${shift.shift_id} off duty (${reason}).`,
      },
    };
  }

  // RELIEVE
  const relieverId = tokens[2] ?? "";
  if (!relieverId) {
    return { ok: false, error: "Usage: RELIEVE <shift_id> <reliever_doctor_id>" };
  }
  if (params.knownDoctorIds && !params.knownDoctorIds.includes(relieverId)) {
    return { ok: false, error: `Unknown reliever doctor_id "${relieverId}".` };
  }
  if (relieverId === shift.doctor_id) {
    return { ok: false, error: "Reliever must be a different doctor." };
  }

  return {
    ok: true,
    action: {
      kind: "upsert_override",
      override: {
        override_id: makeId(),
        ...base,
        status: "relieved",
        delay_minutes: 0,
        reliever_doctor_id: relieverId,
        status_note: `Relieved by ${relieverId}`,
      },
      summary: `${BRAND}: Handed over ${shift.shift_id} to reliever ${relieverId}.`,
    },
  };
}
