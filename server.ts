import 'dotenv/config';
import { bootstrapServices } from './server/bootstrap.ts';
import { buildApp } from './server/buildApp.ts';
import { mountSpa } from './server/static/mountSpa.ts';

/**
 * Shafi Shifa (شافی شفا) server: composition root only.
 *   server/appFactory.ts          hardening, CORS, limits, rawBody for Meta signatures
 *   server/buildApp.ts            mounts every domain router in order
 *   server/static/mountSpa.ts     Vite in development, dist/ in production, SPA fallback
 */
export { createApp } from './server/appFactory.ts';
export { buildApp } from './server/buildApp.ts';

export async function startServer() {
  bootstrapServices();
  const { app, ctx } = buildApp();
  await mountSpa(app, ctx);

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shafi Shifa Hardened Full-Stack Server running on port ${PORT}`);
  });
  return app;
}

startServer().catch((err) => {
  console.error('[Fatal Server Startup Error]:', err);
});
