import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getAppCheck as getAdminAppCheck } from 'firebase-admin/app-check';
import { createSupabaseRateLimitStore } from './supabaseRateLimitStore.ts';

/** Firebase Auth, admin and clinician guards, App Check, and the consultation-summary rate limit. */
export function createAuthMiddleware() {
  
   // Firebase Auth Middlewares
   const requireFirebaseAuth = async (req: any, res: any, next: any) => {
     try {
       const authHeader = req.headers.authorization;
       if (!authHeader || !authHeader.startsWith('Bearer ')) {
         return res.status(401).json({ success: false, error: 'Unauthorized: Missing or invalid Authorization Bearer token.' });
       }
       const token = authHeader.split(' ')[1];
       const decodedToken = await getAdminAuth().verifyIdToken(token);
       req.user = decodedToken;
       next();
     } catch (err: any) {
       return res.status(401).json({ success: false, error: `Unauthorized: Invalid or expired token (${err?.message || 'verification failed'}).` });
     }
   };

   const requireAdmin = async (req: any, res: any, next: any) => {
     try {
       const authHeader = req.headers.authorization;
       if (!authHeader || !authHeader.startsWith('Bearer ')) {
         return res.status(401).json({ success: false, error: 'Unauthorized: Missing admin Authorization Bearer token.' });
       }
       const token = authHeader.split(' ')[1];
       const decodedToken = await getAdminAuth().verifyIdToken(token, true);
       const isAdminToken = Boolean(
         decodedToken &&
         (decodedToken.admin === true ||
           decodedToken.role === 'admin' ||
           decodedToken.role === 'super_admin')
       );
       if (!isAdminToken) {
         return res.status(403).json({ success: false, error: 'Forbidden: Admin privileges required.' });
       }
       req.user = decodedToken;
       next();
     } catch (err: any) {
       return res.status(401).json({ success: false, error: `Unauthorized: Invalid or revoked admin token (${err?.message || 'verification failed'}).` });
     }
   };

   const requireClinicianOrAdmin = async (req: any, res: any, next: any) => {
     try {
       const authHeader = req.headers.authorization;
       if (!authHeader || !authHeader.startsWith('Bearer ')) {
         return res.status(401).json({ success: false, error: 'Unauthorized: Missing or invalid Authorization Bearer token.' });
       }
       const token = authHeader.split(' ')[1];
       const decodedToken = await getAdminAuth().verifyIdToken(token);
       const isAllowed = Boolean(
         decodedToken.admin === true ||
         decodedToken.role === 'admin' ||
         decodedToken.role === 'super_admin' ||
         decodedToken.role === 'doctor' ||
         decodedToken.role === 'senior' ||
         decodedToken.role === 'junior'
       );
       if (!isAllowed) {
         return res.status(403).json({ success: false, error: 'Forbidden: Clinician or administrative role required.' });
       }
       req.user = decodedToken;
       next();
     } catch (err: any) {
       return res.status(401).json({ success: false, error: `Unauthorized: Invalid token (${err?.message || 'verification failed'}).` });
     }
   };

   // Firebase App Check Middleware (reCAPTCHA Enterprise / Play Integrity verification)
   // Controlled exclusively by APP_CHECK_ENFORCE env var, defaulting to false (log only)
   const requireAppCheck = async (req: any, res: any, next: any) => {
     const appCheckToken = req.headers['x-firebase-appcheck'];
     const shouldEnforce = process.env.APP_CHECK_ENFORCE === 'true';

     if (!appCheckToken || typeof appCheckToken !== 'string') {
       if (shouldEnforce) {
         return res.status(401).json({
           success: false,
           error: 'Unauthorized: Missing required Firebase App Check token (X-Firebase-AppCheck header required).',
         });
       }
       // Default false: log only mode
       console.warn(`[AppCheck] Missing token on ${req.method} ${req.originalUrl} (enforce: false, log only).`);
       return next();
     }

     try {
       const appCheckClaims = await getAdminAppCheck().verifyToken(appCheckToken);
       req.appCheck = appCheckClaims;
       return next();
     } catch (err: any) {
       if (shouldEnforce) {
         return res.status(401).json({
           success: false,
           error: `Unauthorized: Invalid Firebase App Check token (${err?.message || 'verification failed'}).`,
         });
       }
       // Default false: log only mode
       console.warn(`[AppCheck] Invalid token on ${req.method} ${req.originalUrl}: ${err?.message} (enforce: false, log only).`);
       return next();
     }
   };

   const geminiSummarizeLimiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 20,
     store: createSupabaseRateLimitStore({ prefix: 'gemini-summarize' }),
     keyGenerator: (req: any) => req.user?.uid || (req.ip ? ipKeyGenerator(req.ip) : 'gemini-user'),
     message: { success: false, error: 'Too many consultation summary requests. Please wait a few minutes.' },
     standardHeaders: true,
     legacyHeaders: false,
   });

  return { requireFirebaseAuth, requireAdmin, requireClinicianOrAdmin, requireAppCheck, geminiSummarizeLimiter };
}
