import { ShiftRule } from "./evaluateHourlyRoster";

/** Backup-line slot reception can mark when mobile data or the main line drops. */
export function createCableFallbackShift(params: {
  shiftId: string;
  doctorId: string;
  facilityId: string;
  specialty?: string;
  startLocal?: string;
  endLocal?: string;
  daysOfWeek?: number[];
}): ShiftRule {
  return {
    shift_id: params.shiftId,
    doctor_id: params.doctorId,
    facility_id: params.facilityId,
    specialty: (params.specialty ?? "general_medicine").toLowerCase(),
    days_of_week: params.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6],
    start_time_local: params.startLocal ?? "00:00",
    end_time_local: params.endLocal ?? "06:00",
    lookahead_minutes: 180,
    coverage_mode: "on_call_fallback",
  };
}
