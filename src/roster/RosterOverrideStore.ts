import { LiveStatusOverride, NightCoverStateInput } from "./evaluateHourlyRoster";

/** The state a shift was in before its latest WhatsApp change (AUDIT-24 / 45). */
export interface UndoPoint {
  shiftId: string;
  effectiveDate: string;
  previous: LiveStatusOverride | null;
  /** ISO time the change was made. */
  savedAt: string;
}

/** Shared contract for the Supabase store and the in-memory test store. */
export interface RosterOverrideStore {
  upsertOverride(override: LiveStatusOverride): Promise<void>;
  clearOverride(shiftId: string, effectiveDate: string): Promise<void>;
  cleanupExpired(now?: Date): Promise<number>;
  getActiveOverrides(now?: Date): Promise<LiveStatusOverride[]>;
  setNightCoverState(state: NightCoverStateInput): Promise<void>;
  getNightCoverStates(effectiveDate: string): Promise<NightCoverStateInput[]>;
  /** Optional: keep undo points where every server instance can see them. */
  saveUndoPoint?(point: UndoPoint): Promise<void>;
  /** Optional: read and remove the undo point for a shift, so it can be used once. */
  takeUndoPoint?(shiftId: string): Promise<UndoPoint | null>;
}
