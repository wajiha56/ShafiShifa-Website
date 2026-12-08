import express, { type Express, type RequestHandler } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export interface AppShell {
  app: Express;
  isProduction: boolean;
  /** 60 requests per minute per IP, already applied to /api/. */
  apiLimiter: RequestHandler;
  /** Smaller JSON limit (300 kb) for routes that take an image. */
  imageRouteLimiter: RequestHandler;
}

/**
 * The Express app with Shafi Shifa's hardening: Helmet + production CSP, the dashboard's own CSP,
 * CORS allow-list, /api rate limit, body limits and request logging.
 * express.json keeps req.rawBody: the WhatsApp webhook needs the exact bytes for X-Hub-Signature-256.
 */
export function createApp(): AppShell {
  const app = express();


  // Trust proxy for Cloud Run / proxy setups
  app.set('trust proxy', 1);

  // 1. Server Hardening: Helmet Security Headers & Production CSP
  const isProduction = process.env.NODE_ENV === 'production';
  app.use(
    helmet({
      contentSecurityPolicy: isProduction
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'", 'https://apis.google.com', 'https://*.googleapis.com'],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: [
                "'self'",
                'data:',
                'blob:',
                'https://images.unsplash.com',
                'https://*.tile.openstreetmap.org',
                'https://*.googleapis.com',
                'https://*.googleusercontent.com',
              ],
              connectSrc: [
                "'self'",
                'https://*.googleapis.com',
                'https://*.firebaseio.com',
                'https://identitytoolkit.googleapis.com',
                'https://securetoken.googleapis.com',
                'https://firestore.googleapis.com',
                'https://*.tile.openstreetmap.org',
                // Live Gujranwala roster reads Supabase (anon key, read-only RLS)
                'https://*.supabase.co',
              ],
              frameSrc: ["'self'", 'blob:'],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
              upgradeInsecureRequests: [],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      frameguard: false,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // GAP-17: clickjacking guard on the real site only. helmet's frameguard stays off so the AI Studio and
  // Cloud Run preview hosts can still show the app in their iframes; shafishifa.com itself may not be framed
  // by anyone else (nginx deployments already send the same header).
  app.use((req, res, next) => {
    if (isProduction && /(^|\.)shafishifa\.com$/i.test(req.hostname || '')) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    }
    next();
  });

  // The static health dashboard (public/dashboard) uses inline scripts and styles,
  // so it gets its own CSP. It loads no Firebase code and makes no network calls.
  if (isProduction) {
    app.use('/dashboard', (_req, res, next) => {
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data:",
          "connect-src 'none'",
          "frame-src 'none'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; ')
      );
      next();
    });
  }

  // 2. CORS: Allow-list from process.env.APP_URL, http://localhost:3000, http://localhost:5173
  const allowedOrigins = [
    process.env.APP_URL,
    'http://localhost:3000',
    'http://localhost:5173',
  ].filter(Boolean) as string[];

  app.use((req, res, next) => {
    const origin = req.headers.origin as string | undefined;
    // GAP-17: only echo origins on the allow-list. A disallowed origin now gets no CORS header at all,
    // instead of the first allowed origin (which told callers what the real origin is). Same-origin
    // requests from shafishifa.com don't need the header.
    if (origin && (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production')) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Firebase-AppCheck');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // 3. Rate Limiter: 60 requests per minute per IP on /api
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
    message: { success: false, error: 'Too many requests, please try again later.' },
  });
  app.use('/api/', apiLimiter);

  // 4. Body limits: 1mb default with rawBody capture for Meta HMAC verification.
  // Upload/OCR routes use imageRouteLimiter (6mb) so 3.5MB base64 prescription photos are not rejected with 413.
  const largePayloadPaths = new Set([
    '/api/prescriptions/extract',
    '/api/doctors/verify-and-register',
    '/api/providers/apply',
  ]);
  const standardJsonParser = express.json({
    limit: '1mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  });
  app.use((req, res, next) => {
    if (largePayloadPaths.has(req.path)) return next();
    return standardJsonParser(req, res, next);
  });
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const imageRouteLimiter = express.json({ limit: '6mb' });

  // 5. Server request logging, path only: queries can hold secrets such as the /join link token (API and error responses only; ignore Vite internal module requests)
  app.use((req, res, next) => {
    const isApi = req.originalUrl.startsWith('/api');
    const start = Date.now();
    res.on('finish', () => {
      if (isApi || res.statusCode >= 400) {
        const duration = Date.now() - start;
        console.log(`[HTTP] ${req.method} ${req.originalUrl.split('?')[0]} - Status: ${res.statusCode} - Duration: ${duration}ms`);
      }
    });
    next();
  });

  return { app, isProduction, apiLimiter, imageRouteLimiter };
}
