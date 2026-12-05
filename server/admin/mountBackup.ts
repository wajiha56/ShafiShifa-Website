import crypto from 'crypto';
import type { Express } from 'express';
import rateLimit from 'express-rate-limit';
import { runPublicDirectoryBackup } from '../scripts/backupPublicDirectory.ts';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import type { ServerContext } from '../serverContext.ts';

function safeSecretEqual(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/**
 * Manual or scheduled public directory backup.
 */
export function mountBackup(app: Express, ctx: ServerContext) {
  const backupRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    validate: { xForwardedForHeader: false },
    message: { success: false, error: 'Too many backup requests. Please try again later.' },
  });

  // API: Instant Manual / Scheduled Trigger for Public Directory JSON Backup
  app.post('/api/admin/backup-now', backupRateLimiter, async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const cronSecretHeader = typeof req.headers['x-cron-secret'] === 'string' ? req.headers['x-cron-secret'] : '';
      const expectedCronSecret = process.env.CRON_SECRET || process.env.BACKUP_CRON_SECRET;

      let authorized = false;

      if (expectedCronSecret && cronSecretHeader && safeSecretEqual(cronSecretHeader, expectedCronSecret)) {
        authorized = true;
      } else if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        try {
          const decodedToken: any = await getAdminAuth().verifyIdToken(token);
          const isAdminClaim =
            decodedToken &&
            (decodedToken.admin === true ||
              decodedToken.role === 'admin' ||
              decodedToken.role === 'super_admin');
          if (isAdminClaim) {
            authorized = true;
          } else {
            return res.status(403).json({
              success: false,
              error: 'Forbidden: Admin privileges required.',
            });
          }
        } catch (err: any) {
          return res.status(401).json({
            success: false,
            error: `Unauthorized: Invalid or expired ID token (${err?.message || 'verification failed'}).`,
          });
        }
      }

      if (!authorized) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized: Valid admin token or X-Cron-Secret header required.',
        });
      }

      const result = await runPublicDirectoryBackup();
      res.json({ success: true, ...result });
    } catch (err: any) {
      console.error('Error executing manual backup:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to trigger backup.' });
    }
  });
}
