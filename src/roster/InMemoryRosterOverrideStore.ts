import {
  LiveStatusOverride,
  NightCoverStateInput,
  overrideKey,
} from "./evaluateHourlyRoster";
import { RosterOverrideStore, UndoPoint } from "./RosterOverrideStore";

/** For tests, the local simulator and offline demos. Same rules as Supabase. */
export class InMemoryRosterOverrideStore implements RosterOverrideStore {
  private overrides = new Map<string, LiveStatusOverride>();
  private night = new Map<string, NightCoverStateInput>();
  private undo = new Map<string, UndoPoint>();

  constructor(initial: LiveStatusOverride[] = []) {
    for (const o of initial) this.overrides.set(overrideKey(o.shift_id, o.effective_date), o);
  }

  async upsertOverride(o: LiveStatusOverride): Promise<void> {
    this.overrides.set(overrideKey(o.shift_id, o.effective_date), o);
  }

  async clearOverride(shiftId: string, effectiveDate: string): Promise<void> {
    this.overrides.delete(overrideKey(shiftId, effectiveDate));
  }

  async cleanupExpired(now: Date = new Date()): Promise<number> {
    let removed = 0;
    for (const [key, o] of this.overrides) {
      if (Date.parse(o.expires_at) < now.getTime()) {
        this.overrides.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  async getActiveOverrides(now: Date = new Date()): Promise<LiveStatusOverride[]> {
    return [...this.overrides.values()].filter(
      (o) => Date.parse(o.expires_at) > now.getTime()
    );
  }

  async setNightCoverState(s: NightCoverStateInput): Promise<void> {
    const state = { ...s, specialty: s.specialty.toLowerCase() };
    this.night.set(`${state.facilityId}::${state.specialty}::${state.effectiveDate}`, state);
  }

  async getNightCoverStates(effectiveDate: string): Promise<NightCoverStateInput[]> {
    return [...this.night.values()].filter((s) => s.effectiveDate === effectiveDate);
  }

  async saveUndoPoint(point: UndoPoint): Promise<void> {
    this.undo.set(point.shiftId, point);
  }

  async takeUndoPoint(shiftId: string): Promise<UndoPoint | null> {
    const point = this.undo.get(shiftId) ?? null;
    this.undo.delete(shiftId);
    return point;
  }
}
