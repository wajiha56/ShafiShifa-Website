import { type Request, type Response, Router } from "express";
import { timingSafeEqual } from "node:crypto";
import { runHeartbeatTick, type HeartbeatStoreAdapter, type SendButtons } from "./rosterHeartbeat";

export * from "./rosterHeartbeat";

function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * POST /api/roster/heartbeat/tick, called by a scheduler (for example Cloud Scheduler every 10 minutes)
 * with the header `x-roster-cron-secret: <ROSTER_CRON_SECRET>`. Off (404) when the secret is not set.
 * Cloud Run sleeps between requests, so the tick is an endpoint rather than an in-process timer.
 */
export function createHeartbeatCronRouter(params: {
  store: HeartbeatStoreAdapter;
  sendButtons: SendButtons;
  cronSecret: string;
  /** doctor_id -> full name, for the WhatsApp question. */
  loadDoctorNames?: () => Promise<Map<string, string>>;
}): Router {
  const router = Router();
  router.post("/tick", async (req: Request, res: Response) => {
    if (!params.cronSecret) return res.status(404).json({ success: false, error: "Heartbeat is off (ROSTER_CRON_SECRET not set)." });
    const given = String(req.headers["x-roster-cron-secret"] ?? "");
    if (!sameSecret(given, params.cronSecret)) return res.status(401).json({ success: false, error: "Unauthorized" });
    try {
      const names = (await params.loadDoctorNames?.().catch(() => null)) ?? new Map<string, string>();
      const result = await runHeartbeatTick({
        store: params.store,
        sendButtons: params.sendButtons,
        doctorName: (id) => names.get(id),
      });
      return res.json({ success: true, ...result });
    } catch (err) {
      console.error("[Shafi Shifa Heartbeat] tick failed", err);
      return res.status(500).json({ success: false, error: "Heartbeat tick failed" });
    }
  });
  return router;
}
