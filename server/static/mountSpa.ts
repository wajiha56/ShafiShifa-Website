import type { Express } from 'express';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import type { ServerContext } from '../serverContext.ts';

/**
 * Vite middleware in development, dist/ in production, and the SPA fallback. Mount last.
 */
export async function mountSpa(app: Express, ctx: ServerContext): Promise<void> {
  let vite: any = null;
  const distPath = fs.existsSync(path.join(process.cwd(), 'dist'))
    ? path.join(process.cwd(), 'dist')
    : fs.existsSync(path.join(process.cwd(), 'build'))
    ? path.join(process.cwd(), 'build')
    : path.join(process.cwd(), 'dist');

  if (process.env.NODE_ENV !== 'production') {
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
  }

  // Express catch-all fallback route for SPA navigation (e.g. /admin, /join-doctor, /delete-account)
  app.get('*', async (req, res, next) => {
    // Avoid capturing API requests that didn't match an endpoint
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ success: false, error: 'API route not found' });
    }

    try {
      if (vite) {
        // Dev: transform index.html dynamically through Vite for HMR and module resolution
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let html = await fs.promises.readFile(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } else {
        // Production: serve built index.html from dist or build output directory
        const indexHtmlPath = fs.existsSync(path.join(distPath, 'index.html'))
          ? path.join(distPath, 'index.html')
          : path.resolve(process.cwd(), 'index.html');
        res.sendFile(indexHtmlPath);
      }
    } catch (err) {
      if (vite) {
        vite.ssrFixStacktrace(err as Error);
      }
      next(err);
    }
  });
}
