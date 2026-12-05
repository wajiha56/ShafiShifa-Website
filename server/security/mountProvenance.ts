import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import { registerHoneybeeRoutes, firestoreHoneybeeStore } from '../honeybeeLock.ts';
import type { ServerContext } from '../serverContext.ts';
import { createClient } from '@supabase/supabase-js';
import { withTimeout } from '../geminiService.ts';

type CheckResult = 'ok' | 'down' | 'not_configured';
const READY_TIMEOUT_MS = 3000;

/** One cheap read with a 3 s cap. Never returns error text, so no table names or keys leak. */
async function checkFirestore(): Promise<CheckResult> {
  return withTimeout<CheckResult>(
    firestoreDb.collection('website_visitors').limit(1).get().then(() => 'ok' as const),
    READY_TIMEOUT_MS,
    () => 'down'
  );
}

async function checkSupabase(): Promise<CheckResult> {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return 'not_configured';
  const db = createClient(url, key, { auth: { persistSession: false } });
  return withTimeout<CheckResult>(
    Promise.resolve(db.from('roster_facilities').select('facility_id', { head: true, count: 'exact' }).limit(1)).then(
      ({ error }) => (error ? 'down' : 'ok')
    ),
    READY_TIMEOUT_MS,
    () => 'down'
  );
}

/**
 * Health check and the Honeybee Lock: signed launch manifest and doctor profile certificates.
 */
export function mountProvenance(app: Express, ctx: ServerContext) {
   // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Shafi Shifa Health Ecosystem' });
  });

  // GAP-08: for an outside uptime monitor (UptimeRobot, Better Stack). Point it at /readyz every 1–5 minutes.
  // /healthz: the server process answers. /readyz: Firestore and Supabase each answer a small read.
  app.get('/healthz', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ status: 'ok' });
  });

  app.get('/readyz', async (_req, res) => {
    const [firestore, supabase] = await Promise.all([checkFirestore(), checkSupabase()]);
    const ready = firestore === 'ok' && supabase !== 'down';
    res.setHeader('Cache-Control', 'no-store');
    res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'degraded', checks: { firestore, supabase } });
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
  registerHoneybeeRoutes(app, firestoreHoneybeeStore(firestoreDb));
}
