import express, { type Request, type Response, Router } from "express";
import rateLimit, { ipKeyGenerator, type Store } from "express-rate-limit";
import { recordDoorstepReport, validateDoorstepReport, type DoorstepAuditStore } from "./doorstepTruth";
import type { HeartbeatStoreAdapter } from "./rosterHeartbeat";
import { createSupabaseRateLimitStore } from "../security/supabaseRateLimitStore.ts";

/**
 * POST /api/roster/doorstep-truth
 *   201 accepted · 409 already counted (same intent, or same phone for the same sitting)
 *   400 rejected for good (the phone drops it) · 429 slow down · 503 roster not configured (the phone retries)
 */
export function createDoorstepTruthRouter(params: {
  audit: DoorstepAuditStore | null;
  heartbeat: Pick<HeartbeatStoreAdapter, "decay"> | null;
  salt: string;
  now?: () => Date;
  rateLimitStore?: Store;
}): Router {
  const router = Router();
  router.use(
    "/",
    rateLimit({
      windowMs: 15 * 60_000,
      max: 30,
      store: params.rateLimitStore ?? createSupabaseRateLimitStore({ prefix: "doorstep-truth" }),
      keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : "doorstep"),
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, error: "Too many answers from this connection. Please try later." },
    })
  );
  router.post("/", express.json({ limit: "4kb" }), async (req: Request, res: Response) => {
    if (!params.audit || !params.heartbeat) {
      return res.status(503).json({ success: false, error: "Roster is not configured yet." });
    }
    const now = params.now?.() ?? new Date();
    const v = validateDoorstepReport(req.body, now);
    if (v.ok === false) return res.status(400).json({ success: false, error: v.error });
    try {
      const result = await recordDoorstepReport({
        input: v.value,
        tapped: v.tapped,
        answered: v.answered,
        audit: params.audit,
        heartbeat: params.heartbeat,
        salt: params.salt,
        now,
      });
      if (result.status === "duplicate") return res.status(409).json({ success: true, duplicate: true });
      return res.status(201).json({ success: true, downgraded: result.downgraded });
    } catch (err) {
      console.error("[Shafi Shifa Doorstep] report failed", err);
      return res.status(500).json({ success: false, error: "Could not save the answer. It will be retried." });
    }
  });
  return router;
}
