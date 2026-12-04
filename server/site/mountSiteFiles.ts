import type { Express } from 'express';
import path from 'path';
import promoRouter from '../../src/routes/promo.js';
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

  // Mount Secure Express Promo Controller Route (POST /api/promo/validate & POST /validate)
  app.use(promoRouter);

  // TWA Digital Asset Links JSON endpoint (Served over HTTPS as application/json, no redirect)
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(path.join(process.cwd(), 'public/.well-known/assetlinks.json'));
  });

  // Public robots.txt route
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.sendFile(path.join(process.cwd(), 'public/robots.txt'));
  });

  // Dynamic XML Sitemap route
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const xml = await generateSitemapXml();
      res.setHeader('Content-Type', 'application/xml');
      res.send(xml);
    } catch (err) {
      res.status(500).send('Error generating sitemap XML.');
    }
  });
}
