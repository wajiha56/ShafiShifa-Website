import type { SupabaseClient } from "@supabase/supabase-js";
import type { DoctorProfile, FacilityLocation } from "../../src/roster/evaluateHourlyRoster";
import type { RosterCommandConfig } from "../../src/roster/createGujranwalaWebhook";
import { rowToDoctor, rowToFacility, rowToSender, rowToShift } from "../../src/roster/rosterRowMappers";

export interface RosterDirectorySnapshot extends RosterCommandConfig {
  doctors: DoctorProfile[];
  facilities: FacilityLocation[];
}

/**
 * Server-side, cached read of doctors, clinics, shifts and authorised senders.
 * Use the SERVICE ROLE client: roster_authorized_senders is not public.
 */
export class SupabaseRosterDirectory {
  private cache: { at: number; snapshot: RosterDirectorySnapshot } | null = null;
  private lastGood: RosterDirectorySnapshot | null = null;
  private inflight: Promise<RosterDirectorySnapshot> | null = null;

  constructor(private readonly client: SupabaseClient, private readonly ttlMs = 60_000) {}

  invalidate(): void {
    this.cache = null;
  }

  async load(): Promise<RosterDirectorySnapshot> {
    if (this.cache && Date.now() - this.cache.at < this.ttlMs) return this.cache.snapshot;
    this.inflight ??= this.fetch().finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  private async fetch(): Promise<RosterDirectorySnapshot> {
    const [doc, fac, shift, sender] = await Promise.all([
      this.client.from("roster_doctors").select("*").eq("is_active", true),
      this.client.from("roster_facilities").select("*").eq("is_active", true),
      this.client.from("roster_shifts").select("*").eq("is_active", true),
      this.client.from("roster_authorized_senders").select("*").eq("is_active", true),
    ]);
    const err = doc.error || fac.error || shift.error || sender.error;
    if (err) {
      // Serve the last good copy rather than locking every clinic out.
      if (this.lastGood) return this.lastGood;
      throw new Error(`Roster directory load failed: ${err.message}`);
    }
    const doctors = (doc.data ?? []).map(rowToDoctor);
    const snapshot: RosterDirectorySnapshot = {
      doctors,
      facilities: (fac.data ?? []).map(rowToFacility),
      shifts: (shift.data ?? []).map(rowToShift),
      authorizedSenders: (sender.data ?? []).map(rowToSender),
      doctorIds: doctors.map((d) => d.doctor_id),
    };
    this.cache = { at: Date.now(), snapshot };
    this.lastGood = snapshot;
    return snapshot;
  }
}
