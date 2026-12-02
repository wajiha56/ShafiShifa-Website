import { LiveStatusOverride, NightCoverStateInput } from "./evaluateHourlyRoster";

/** Shared contract for the Supabase store and the in-memory test store. */
export interface RosterOverrideStore {
  upsertOverride(override: LiveStatusOverride): Promise<void>;
  clearOverride(shiftId: string, effectiveDate: string): Promise<void>;
  cleanupExpired(now?: Date): Promise<number>;
  getActiveOverrides(now?: Date): Promise<LiveStatusOverride[]>;
  setNightCoverState(state: NightCoverStateInput): Promise<void>;
  getNightCoverStates(effectiveDate: string): Promise<NightCoverStateInput[]>;
}
