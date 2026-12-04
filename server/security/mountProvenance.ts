import type { Express } from 'express';
import { firestoreDb } from '../firestoreAdmin.ts';
import { registerHoneybeeRoutes, firestoreHoneybeeStore } from '../honeybeeLock.ts';
import type { ServerContext } from '../serverContext.ts';

/**
 * Health check and the Honeybee Lock: signed launch manifest and doctor profile certificates.
 */
export function mountProvenance(app: Express, ctx: ServerContext) {
   // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Shafi Shifa Health Ecosystem' });
  });

  // Honeybee Lock: signed launch manifest + doctor profile certificates from Honeybee Code Studio
  registerHoneybeeRoutes(app, firestoreHoneybeeStore(firestoreDb));
}
