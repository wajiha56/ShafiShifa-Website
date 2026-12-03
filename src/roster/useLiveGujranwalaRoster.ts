import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  DoctorProfile,
  FacilityLocation,
  LiveStatusOverride,
  NightCoverStateInput,
  ShiftRule,
} from "./evaluateHourlyRoster";
import { getKarachiClockParts } from "./evaluateHourlyRoster";
import {
  rowToDoctor,
  rowToFacility,
  rowToNightState,
  rowToOverride,
  rowToShift,
} from "./rosterRowMappers";
import { getRosterCacheInfo, type RosterCacheInfo } from "../lib/supabase";

export interface UseLiveGujranwalaRosterResult {
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
  shifts: ShiftRule[];
  overrides: LiveStatusOverride[];
  nightCoverStates: NightCoverStateInput[];
  lastSyncedAt: Date | null;
  /** True when the roster on screen is the phone's saved copy (no signal). lastSyncedAt is then when it was saved. */
  fromOfflineCopy: boolean;
  error: string | null;
  loading: boolean;
  refreshNow: () => Promise<void>;
}

const OVERRIDE_COLUMNS =
  "override_id, shift_id, doctor_id, facility_id, effective_date, status, delay_minutes, reliever_doctor_id, expires_at, updated_at";

/**
 * Browser hook. Pass a client built with the ANON key (read-only via RLS).
 * Directory tables (doctors, clinics, shifts) and live state (overrides,
 * night cover) are polled together.
 */
export function useLiveGujranwalaRoster(params: {
  supabase: SupabaseClient;
  pollIntervalMs?: number;
  /** Where to learn if the answer was the offline copy. Defaults to the shared browser client's record. */
  cacheInfo?: () => RosterCacheInfo;
}): UseLiveGujranwalaRosterResult {
  const { supabase, pollIntervalMs = 60_000, cacheInfo = getRosterCacheInfo } = params;
  const [fromOfflineCopy, setFromOfflineCopy] = useState(false);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [facilities, setFacilities] = useState<FacilityLocation[]>([]);
  const [shifts, setShifts] = useState<ShiftRule[]>([]);
  const [overrides, setOverrides] = useState<LiveStatusOverride[]>([]);
  const [nightCoverStates, setNightCoverStates] = useState<NightCoverStateInput[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const sync = useCallback(async () => {
    try {
      const now = new Date();
      const today = getKarachiClockParts(now).dateStr;

      const [docRes, facRes, shiftRes, ovrRes, nightRes] = await Promise.all([
        supabase
          .from("roster_doctors")
          .select("doctor_id, full_name, credentials, primary_specialty, secondary_specialties, phone_public, last_verified_at")
          .eq("is_active", true),
        supabase
          .from("roster_facilities")
          .select("facility_id, facility_name, facility_type, city, area_or_uc, maps_url, supports_night_cover")
          .eq("is_active", true),
        supabase
          .from("roster_shifts")
          .select("shift_id, doctor_id, facility_id, specialty, days_of_week, start_time_local, end_time_local, lookahead_minutes, coverage_mode, reliever_doctor_id")
          .eq("is_active", true),
        // Filter by expiry only: an overnight shift's override keeps YESTERDAY's
        // date after midnight, so an effective_date = today filter would drop it.
        supabase.from("roster_overrides").select(OVERRIDE_COLUMNS).gt("expires_at", now.toISOString()),
        // Inactive rows matter: they are how NIGHT OFF switches cover off.
        supabase
          .from("roster_night_cover")
          .select("facility_id, specialty, effective_date, active, window_start, window_end")
          .eq("effective_date", today),
      ]);

      const firstErr = docRes.error || facRes.error || shiftRes.error || ovrRes.error || nightRes.error;
      if (firstErr) throw new Error(firstErr.message);

      setDoctors((docRes.data ?? []).map(rowToDoctor));
      setFacilities((facRes.data ?? []).map(rowToFacility));
      setShifts((shiftRes.data ?? []).map(rowToShift));
      setOverrides((ovrRes.data ?? []).map(rowToOverride));
      setNightCoverStates((nightRes.data ?? []).map(rowToNightState));
      // Honest timestamp: an offline answer shows when it was saved, not "now".
      const info = cacheInfo();
      setFromOfflineCopy(info.offline);
      setLastSyncedAt(info.offline && info.cachedAt ? info.cachedAt : now);
      setError(null);
    } catch (err) {
      // Keep showing the last good data; just surface the error.
      setError(err instanceof Error ? err.message : "Failed to sync live roster state.");
    } finally {
      setLoading(false);
    }
  }, [supabase, cacheInfo]);

  useEffect(() => {
    sync();
    const timer = window.setInterval(sync, pollIntervalMs);
    // Refresh as soon as the phone/TWA comes back to the foreground.
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [sync, pollIntervalMs]);

  return {
    doctors,
    facilities,
    shifts,
    overrides,
    nightCoverStates,
    lastSyncedAt,
    fromOfflineCopy,
    error,
    loading,
    refreshNow: sync,
  };
}
