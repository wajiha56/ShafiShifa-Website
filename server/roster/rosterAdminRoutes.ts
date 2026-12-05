import crypto from "node:crypto";
import express, { NextFunction, Request, Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  AdminResult,
  validateDoctorInput,
  validateFacilityInput,
  validateSenderInput,
  validateShiftInput,
} from "../../src/roster/validateAdminPayload";
import type { SupabaseRosterDirectory } from "./SupabaseRosterDirectory";

function tokensMatch(given: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Admin upserts for doctors, clinics, shifts and WhatsApp senders.
 * Mount at /api/admin/roster. Serve over HTTPS only.
 */
export function createRosterAdminRouter(params: {
  supabaseAdmin: SupabaseClient;
  adminSecret: string;
  directory?: SupabaseRosterDirectory;
}) {
  if (!params.adminSecret || params.adminSecret.length < 24) {
    throw new Error("ROSTER_ADMIN_SECRET must be set and at least 24 characters long");
  }
  const router = express.Router();
  const failures = new Map<string, { count: number; since: number }>();
  const WINDOW_MS = 15 * 60 * 1000;
  const MAX_FAILURES = 10;
  const MAX_TRACKED_IPS = 5000;

  const pruneFailures = (now: number) => {
    if (failures.size < MAX_TRACKED_IPS) return;
    for (const [key, entry] of failures) {
      if (now - entry.since >= WINDOW_MS) {
        failures.delete(key);
      }
    }
    if (failures.size >= MAX_TRACKED_IPS) {
      const oldestKey = failures.keys().next().value;
      if (oldestKey) failures.delete(oldestKey);
    }
  };

  router.use(express.json({ limit: "64kb" }));
  router.use((req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip ?? "unknown";
    const now = Date.now();
    const f = failures.get(ip);
    if (f && now - f.since < WINDOW_MS && f.count >= MAX_FAILURES) {
      return res.status(429).json({ error: "Too many failed attempts. Try again later." });
    }
    const token = req.header("x-admin-token") ?? "";
    if (!tokensMatch(token, params.adminSecret)) {
      pruneFailures(now);
      const fresh = !f || now - f.since >= WINDOW_MS;
      failures.set(ip, { count: fresh ? 1 : f!.count + 1, since: fresh ? now : f!.since });
      return res.status(401).json({ error: "Wrong admin token" });
    }
    failures.delete(ip);
    return next();
  });

  const upsertRoute = (
    path: string,
    table: string,
    validate: (b: Record<string, unknown>) => AdminResult<Record<string, unknown>>,
    onConflict: string
  ) =>
    router.post(path, async (req: Request, res: Response) => {
      const result = validate((req.body ?? {}) as Record<string, unknown>);
      if (result.ok === false) return res.status(400).json({ errors: result.errors });
      const { error } = await params.supabaseAdmin.from(table).upsert(result.value, { onConflict });
      if (error) return res.status(400).json({ errors: [error.message] });
      params.directory?.invalidate();
      return res.json({ ok: true, saved: result.value });
    });

  upsertRoute("/doctor", "roster_doctors", validateDoctorInput, "doctor_id");
  upsertRoute("/facility", "roster_facilities", validateFacilityInput, "facility_id");
  upsertRoute("/shift", "roster_shifts", validateShiftInput, "shift_id");
  upsertRoute("/sender", "roster_authorized_senders", validateSenderInput, "phone_normalized");

  // Everything the admin panel lists, senders included (never exposed to the public site).
  router.get("/directory", async (_req: Request, res: Response) => {
    // Holds staff phone numbers: never stored by browsers, proxies or the service worker.
    res.set("Cache-Control", "no-store");
    const tables = ["roster_doctors", "roster_facilities", "roster_shifts", "roster_authorized_senders"];
    const results = await Promise.all(tables.map((t) => params.supabaseAdmin.from(t).select("*")));
    const err = results.find((r) => r.error)?.error;
    if (err) return res.status(500).json({ errors: [err.message] });
    const [doctors, facilities, shifts, senders] = results.map((r) => r.data ?? []);
    return res.json({ doctors, facilities, shifts, senders });
  });

  return router;
}
