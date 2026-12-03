import type { Express } from "express";
import { createClient } from "@supabase/supabase-js";
import { createRosterAdminRouter } from "./rosterAdminRoutes";
import { createRosterServices, createRosterWebhookRouter, readRosterEnv } from "./rosterWebhook";
import { createDoorstepTruthRouter } from "./doorstepTruthRoute";
import { createHeartbeatCronRouter } from "./rosterHeartbeatCron";

export const DOORSTEP_PATH = "/api/roster/doorstep-truth";
export const HEARTBEAT_PATH = "/api/roster/heartbeat";

/**
 * One call wires the roster into shafishifa.com's server.ts.
 * Call it BEFORE app.use(express.json()) and before the SPA fallback route.
 *
 *   mountRoster(app, { ownWebhook: false }); // sharing the existing WhatsApp webhook
 */
export function mountRoster(app: Express, opts: { ownWebhook?: boolean } = {}) {
  const env = readRosterEnv();
  if (!env.supabaseUrl || !env.serviceRoleKey) {
    throw new Error("Roster needs SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY");
  }
  const supabaseAdmin = createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { persistSession: false },
  });
  const services = createRosterServices({
    supabaseAdmin,
    accessToken: env.accessToken,
    phoneNumberId: env.phoneNumberId,
    graphApiVersion: env.graphApiVersion,
  });

  if (opts.ownWebhook) {
    app.use(
      "/api/whatsapp/roster",
      createRosterWebhookRouter({ services, verifyToken: env.verifyToken, appSecret: env.appSecret })
    );
  }
  app.use(DOORSTEP_PATH, createDoorstepTruthRouter({ audit: services.heartbeat, heartbeat: services.heartbeat, salt: env.doorstepSalt }));
  app.use(
    HEARTBEAT_PATH,
    createHeartbeatCronRouter({
      store: services.heartbeat,
      sendButtons: services.sendButtons,
      cronSecret: env.cronSecret,
      loadDoctorNames: async () => new Map((await services.directory.load()).doctors.map((d) => [d.doctor_id, d.full_name])),
    })
  );
  if (!env.cronSecret) console.warn("[Shafi Shifa Roster] ROSTER_CRON_SECRET not set: heartbeat tick is off.");
  if (env.adminSecret) {
    app.use(
      "/api/admin/roster",
      createRosterAdminRouter({ supabaseAdmin, adminSecret: env.adminSecret, directory: services.directory })
    );
  } else {
    console.warn("[Shafi Shifa Roster] ROSTER_ADMIN_SECRET not set: admin API is off.");
  }
  return services; // pass to tryHandleRosterMessage() from the existing WhatsApp bot
}

/** Same as mountRoster, but logs and returns null when the roster env vars are not set yet. */
export function mountRosterIfConfigured(app: Express, opts: { ownWebhook?: boolean } = {}) {
  try {
    return mountRoster(app, opts);
  } catch (err) {
    console.warn(`[Shafi Shifa Roster] off: ${(err as Error).message}`);
    // Patients' phones keep their answers and retry on 503 until the roster is switched on.
    app.use(DOORSTEP_PATH, createDoorstepTruthRouter({ audit: null, heartbeat: null, salt: "" }));
    return null;
  }
}
