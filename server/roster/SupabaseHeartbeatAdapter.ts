import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthorizedSenderRule } from "../../src/roster/createGujranwalaWebhook";
import { rowToSender } from "../../src/roster/rosterRowMappers";
import type { DecayReason, HeartbeatStoreAdapter, LiveOverrideRow } from "./rosterHeartbeat";
import type { DoorstepAuditStore, StoredDoorstepReport } from "./doorstepTruth";

const LIVE_COLUMNS = "override_id, shift_id, doctor_id, facility_id, updated_at, expires_at, nudge_sent_at, confirmed_by_phone";

/**
 * Heartbeat and doorstep-truth storage on Supabase. Construct it with the SERVICE ROLE client only:
 * the columns and tables it touches are not readable by the public.
 */
export class SupabaseHeartbeatAdapter implements HeartbeatStoreAdapter, DoorstepAuditStore {
  constructor(
    private readonly client: SupabaseClient,
    private readonly senders: () => Promise<AuthorizedSenderRule[]> = async () => {
      const { data, error } = await client.from("roster_authorized_senders").select("*").eq("is_active", true);
      if (error) throw new Error(`Failed to load senders: ${error.message}`);
      return (data ?? []).map(rowToSender);
    }
  ) {}

  async listLiveOverrides(now: Date): Promise<LiveOverrideRow[]> {
    const { data, error } = await this.client
      .from("roster_overrides")
      .select(LIVE_COLUMNS)
      .eq("status", "sitting_now")
      .gt("expires_at", now.toISOString());
    if (error) throw new Error(`Failed to load live overrides: ${error.message}`);
    return (data ?? []) as LiveOverrideRow[];
  }

  async getOverride(overrideId: string): Promise<LiveOverrideRow | null> {
    const { data, error } = await this.client
      .from("roster_overrides")
      .select(LIVE_COLUMNS)
      .eq("override_id", overrideId)
      .eq("status", "sitting_now")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw new Error(`Failed to load override: ${error.message}`);
    return (data as LiveOverrideRow | null) ?? null;
  }

  private async patch(overrideId: string, values: Record<string, unknown>, what: string) {
    const { error } = await this.client.from("roster_overrides").update(values).eq("override_id", overrideId);
    if (error) throw new Error(`Failed to ${what}: ${error.message}`);
  }

  markNudged(overrideId: string, at: Date) {
    return this.patch(overrideId, { nudge_sent_at: at.toISOString() }, "mark nudge");
  }

  decay(overrideId: string, reason: DecayReason, at: Date) {
    return this.patch(overrideId, { expires_at: at.toISOString(), decay_reason: reason }, "end live state");
  }

  extend(overrideId: string, until: Date, at: Date) {
    return this.patch(
      overrideId,
      { updated_at: at.toISOString(), expires_at: until.toISOString(), nudge_sent_at: null, decay_reason: null },
      "extend live state"
    );
  }

  authorizedSenders() {
    return this.senders();
  }

  async insertReport(r: StoredDoorstepReport): Promise<"inserted" | "duplicate"> {
    const { error } = await this.client.from("doorstep_truth_reports").insert(r);
    if (!error) return "inserted";
    if (error.code === "23505") return "duplicate"; // unique_violation: same intent, or same phone for this sitting
    throw new Error(`Failed to save doorstep report: ${error.message}`);
  }

  async countDistinctClosers(shiftId: string, since: Date): Promise<number> {
    const { data, error } = await this.client
      .from("doorstep_truth_reports")
      .select("reporter_hash")
      .eq("shift_id", shiftId)
      .eq("outcome", "closed_mismatch")
      .gte("answered_at", since.toISOString());
    if (error) throw new Error(`Failed to count reports: ${error.message}`);
    return new Set((data ?? []).map((d: { reporter_hash: string }) => d.reporter_hash)).size;
  }

  async awardPoint(reporterHash: string): Promise<void> {
    const { error } = await this.client.rpc("award_community_point", { p_reporter_hash: reporterHash });
    if (error) console.warn(`[Shafi Shifa Doorstep] point not awarded: ${error.message}`); // a thank-you, never blocking
  }

  async findLiveOverrideId(shiftId: string, now: Date): Promise<string | null> {
    const { data, error } = await this.client
      .from("roster_overrides")
      .select("override_id")
      .eq("shift_id", shiftId)
      .eq("status", "sitting_now")
      .gt("expires_at", now.toISOString())
      .limit(1);
    if (error) throw new Error(`Failed to find live override: ${error.message}`);
    return (data?.[0] as { override_id: string } | undefined)?.override_id ?? null;
  }
}
