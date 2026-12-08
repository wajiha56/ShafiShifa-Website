import { createApp } from './appFactory.ts';
import { createAuthMiddleware } from './security/authMiddleware.ts';
import { DEFAULT_ADMIN_EMAIL } from './bootstrap.ts';
import { mountRosterIfConfigured } from './roster/mountRoster.ts';
import type { ServerContext } from './serverContext.ts';
import { mountProvenance } from './security/mountProvenance.ts';
import { mountWhatsApp } from './whatsapp/mountWhatsApp.ts';
import { mountJoinApi } from './whatsapp/mountJoinApi.ts';
import { mountSiteFiles } from './site/mountSiteFiles.ts';
import { mountEngagement } from './engagement/mountEngagement.ts';
import { mountProviderOnboarding } from './directory/mountProviderOnboarding.ts';
import { mountPatientRecords } from './clinical/mountPatientRecords.ts';
import { mountAdmin } from './admin/mountAdmin.ts';
import { mountPilotMetrics } from './admin/mountPilotMetrics.ts';
import { mountDirectory } from './directory/mountDirectory.ts';
import { mountBackup } from './admin/mountBackup.ts';
import { mountAiTriage } from './ai/mountAiTriage.ts';
import { mountHoneycomb } from './honeycomb/mountHoneycomb.ts';
import { mountDemoApiV1 } from './demo/mountDemoApiV1.ts';
import { mountDoctorSummary } from './directory/mountDoctorSummary.ts';
import { mountFhir } from './fhir/mountFhir.ts';
import { loadFhirSource } from './fhir/loadFhirSource.ts';
import { getCountryPack } from '../src/shared/country/index.ts';
import { mountQueues } from './admin/mountQueues.ts';

/**
 * Every API route, in the same order server.ts registered them before the split
 * (Express matches the first route that fits, so order matters). Add the SPA last (server/static/mountSpa.ts).
 */
export function buildApp() {
  getCountryPack(process.env.COUNTRY_PACK); // a wrong code stops the server here, not on a patient's message
  const shell = createApp();
  const { app } = shell;
  const ctx: ServerContext = {
    ...createAuthMiddleware(),
    apiLimiter: shell.apiLimiter,
    imageRouteLimiter: shell.imageRouteLimiter,
    isProduction: shell.isProduction,
    DEFAULT_ADMIN_EMAIL,
    rosterServices: null,
  };

  mountProvenance(app, ctx);
  // Live Gujranwala roster: admin API, doorstep truth, heartbeat tick and WhatsApp roster commands.
  // Stays off (with a log line) until SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.
  ctx.rosterServices = mountRosterIfConfigured(app);
  mountWhatsApp(app, ctx);
  mountJoinApi(app, ctx);
  mountSiteFiles(app, ctx);
  mountEngagement(app, ctx);
  mountProviderOnboarding(app, ctx);
  mountPatientRecords(app, ctx);
  mountAdmin(app, ctx);
  mountPilotMetrics(app, ctx);
  mountDirectory(app, ctx);
  mountBackup(app, ctx);
  mountAiTriage(app, ctx);
  mountHoneycomb(app, ctx);
  // Admin queues for ShafiPharm orders and Home Shifa bookings (/admin/queues page).
  mountQueues(app);
  // Read-only provider directory for other health systems. Off unless FHIR_DIRECTORY_ENABLED=true.
  mountFhir(app, {
    enabled: process.env.FHIR_DIRECTORY_ENABLED === 'true',
    loadSource: () => loadFhirSource(ctx),
    rateLimiter: ctx.apiLimiter,
  });
  // Real /api/v1 routes go before the demo block, which 404s every /api/v1 path while demo is off.
  mountDoctorSummary(app);
  mountDemoApiV1(app, ctx);
  return { app, ctx };
}
