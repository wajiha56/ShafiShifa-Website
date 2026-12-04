import type { RequestHandler } from 'express';
import type { createAuthMiddleware } from './security/authMiddleware.ts';
import type { mountRosterIfConfigured } from './roster/mountRoster.ts';

/** What every domain router gets from the composition root (server/buildApp.ts). */
export type ServerContext = ReturnType<typeof createAuthMiddleware> & {
  apiLimiter: RequestHandler;
  imageRouteLimiter: RequestHandler;
  isProduction: boolean;
  DEFAULT_ADMIN_EMAIL: string;
  rosterServices: ReturnType<typeof mountRosterIfConfigured>;
};
