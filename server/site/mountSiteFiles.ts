import type { Express } from 'express';
import path from 'path';
import promoRouter from './promo.ts';
import { createAccountDeletionRouter, firestoreAccountDeletionStore } from './accountDeletion.ts';
import { generateSitemapXml } from '../scripts/generateSitemap.ts';
import type { ServerContext } from '../serverContext.ts';

/**
 * Client error log, promo codes, Android asset links, robots.txt and sitemap.xml.
 */
export function mountSiteFiles(app: Express, ctx: ServerContext) {
  const { apiLimiter } = ctx;
  // API Client Error Log Route
  app.post('/api/log', apiLimiter, (req, res) => {
    const { message, error, componentStack } = req.body || {};
    console.warn(`[Client Error Log]: ${message || error || 'Client error reported'}`);
    if (componentStack) {
      console.warn(`[Client Error Component Stack]:\n${componentStack}`);
    }
    res.json({ success: true });
  });

  // Public account-deletion form: server-side write only (T-01). Firestore rules deny browser creates.
  app.use('/api/account-deletion', createAccountDeletionRouter({ store: firestoreAccountDeletionStore }));

  // Mount Express Promo Controller Route (POST /api/promo/validate)
  app.use(promoRouter);

  // TWA Digital Asset Links JSON endpoint (Served over HTTPS as application/json, no redirect)
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(path.join(process.cwd(), 'public/.well-known/assetlinks.json'));
  });

  // Public robots.txt route
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(path.join(process.cwd(), 'public/robots.txt'));
  });

  // Dynamic XML Sitemap route
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const baseUrl = process.env.APP_URL || 'https://shafishifa.com';
      const xml = await generateSitemapXml(baseUrl);
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(xml);
    } catch {
      res.status(500).send('Error generating sitemap XML.');
    }
  });
}
