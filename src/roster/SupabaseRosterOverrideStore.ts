import type { SupabaseClient } from "@supabase/supabase-js";
import { LiveStatusOverride, NightCoverStateInput } from "./evaluateHourlyRoster";
import { RosterOverrideStore, UndoPoint } from "./RosterOverrideStore";
import { rowToNightState, rowToOverride } from "./rosterRowMappers";

/** Server-side store. Construct it with the SERVICE ROLE client only. */
export class SupabaseRosterOverrideStore implements RosterOverrideStore {
  constructor(
    private readonly client: SupabaseClient,
    private readonly overridesTable = "roster_overrides",
    private readonly nightCoverTable = "roster_night_cover",
    private readonly undoTable = "roster_undo_points"
  ) {}

  async upsertOverride(o: LiveStatusOverride): Promise<void> {
    const { error } = await this.client.from(this.overridesTable).upsert(
      {
        override_id: o.override_id,
        shift_id: o.shift_id,
        doctor_id: o.doctor_id,
        facility_id: o.facility_id,
        effective_date: o.effective_date,
        status: o.status,
        delay_minutes: o.delay_minutes ?? 0,
        status_note: o.status_note ?? null,
        reliever_doctor_id: o.reliever_doctor_id ?? null,
        expires_at: o.expires_at,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "shift_id,effective_date" }
    );
    if (error) throw new Error(`Failed to upsert override: ${error.message}`);
  }

  async clearOverride(shiftId: string, effectiveDate: string): Promise<void> {
    const { error } = await this.client
      .from(this.overridesTable)
      .delete()
      .eq("shift_id", shiftId)
      .eq("effective_date", effectiveDate);
    if (error) throw new Error(`Failed to clear override for ${shiftId}: ${error.message}`);
  }

  async cleanupExpired(now: Date = new Date()): Promise<number> {
    // .select() is required for Supabase to return the deleted rows.
    const { data, error } = await this.client
      .from(this.overridesTable)
      .delete()
      .lt("expires_at", now.toISOString())
      .select("override_id");
    if (error) throw new Error(`Failed to clean up expired overrides: ${error.message}`);
    return data?.length ?? 0;
  }

  async getActiveOverrides(now: Date = new Date()): Promise<LiveStatusOverride[]> {
    const { data, error } = await this.client
      .from(this.overridesTable)
      .select("*")
      .gt("expires_at", now.toISOString());
    if (error) throw new Error(`Failed to load active overrides: ${error.message}`);
    return (data ?? []).map(rowToOverride);
  }

  async setNightCoverState(state: NightCoverStateInput): Promise<void> {
    const { error } = await this.client.from(this.nightCoverTable).upsert(
      {
        facility_id: state.facilityId,
        specialty: state.specialty.toLowerCase(),
        effective_date: state.effectiveDate,
        active: state.active,
        window_start: state.window?.start ?? null,
        window_end: state.window?.end ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "facility_id,specialty,effective_date" }
    );
    if (error) throw new Error(`Failed to save night cover state: ${error.message}`);
  }

  async getNightCoverStates(effectiveDate: string): Promise<NightCoverStateInput[]> {
    const { data, error } = await this.client
      .from(this.nightCoverTable)
      .select("*")
      .eq("effective_date", effectiveDate);
    if (error) throw new Error(`Failed to load night cover states: ${error.message}`);
    return (data ?? []).map(rowToNightState);
  }

  async saveUndoPoint(point: UndoPoint): Promise<void> {
    const { error } = await this.client.from(this.undoTable).upsert(
      {
        shift_id: point.shiftId,
        effective_date: point.effectiveDate,
        previous: point.previous,
        saved_at: point.savedAt,
      },
      { onConflict: "shift_id" }
    );
    if (error) throw new Error(`Failed to save undo point: ${error.message}`);
  }

  async takeUndoPoint(shiftId: string): Promise<UndoPoint | null> {
    // Delete and return in one call, so two quick UNDOs can't both use it.
    const { data, error } = await this.client
      .from(this.undoTable)
      .delete()
      .eq("shift_id", shiftId)
      .select("*");
    if (error) throw new Error(`Failed to read undo point: ${error.message}`);
    const row = data?.[0];
    if (!row) return null;
    return {
      shiftId: String(row.shift_id),
      effectiveDate: String(row.effective_date),
      previous: (row.previous as LiveStatusOverride | null) ?? null,
      savedAt: String(row.saved_at),
    };
  }
}
