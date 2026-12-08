/**
 * Shafi Shifa (شافی شفا) · WhatsApp join API (WA-1): GET /api/join/session and POST /api/join/submit.
 * The phone number always comes from the signed one-time link, never from the form.
 */
import crypto from 'node:crypto';
import express from 'express';
import type { Express, Request, RequestHandler, Response } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { ServerContext } from '../serverContext.ts';
import { createSupabaseRateLimitStore } from '../security/supabaseRateLimitStore.ts';
import { maskPhone } from '../admin/queueAdmin.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import {
  validateProviderDetails,
  type ProviderCategory,
} from '../../src/shared/providerOnboardingFields.ts';
import {
  MIN_ONBOARDING_SECRET_LENGTH,
  readJoinToken,
} from './joinToken.ts';
import type { SessionRow } from './providerOnboarding.ts';
import {
  getServerSupabase,
  SupabaseOnboardingSessions,
} from './SupabaseOnboardingSessions.ts';

const WINDOW_24H_MS = 24 * 60 * 60 * 1000;
const CONSENT_TEXT_VERSION = 'wa-2026-12';

const CATEGORY_KEYWORD: Readonly<Record<ProviderCategory, { en: string; ur: string }>> = {
  Doctor: { en: 'JOIN DOCTOR', ur: 'شامل ڈاکٹر' },
  Lab: { en: 'JOIN LAB', ur: 'شامل لیب' },
  Pharmacy_HBCS: { en: 'JOIN PHARMACY', ur: 'شامل فارمیسی' },
  Device_Dealer: { en: 'JOIN DEVICES', ur: 'شامل آلات' },
};

export interface HbcsQueueInsertRow {
  onboarding_category: ProviderCategory;
  node_id: number;
  entity_name: string;
  license_or_council_id: string;
  contact_whatsapp: string;
  source: 'whatsapp';
  phone_verified_at: string;
  consent_public_at: string;
  consent_text_version: string;
  details: Record<string, unknown>;
  cold_chain_available: boolean;
  verification_status: 'Pending_HBCS_Audit';
}

export interface JoinApiOverrides {
  secret?: string;
  sessions?: {
    get(phone: string): Promise<SessionRow | null>;
    upsert(row: SessionRow): Promise<void>;
  } | null;
  insertQueueRow?: ((row: HbcsQueueInsertRow) => Promise<{ id: string }>) | null;
  replyWhatsApp?: ((toPhone: string, body: string) => Promise<void>) | null;
  sendAdminAlert?: (params: { text: string }) => Promise<unknown>;
  now?: () => Date;
  rateLimiter?: RequestHandler;
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function sendExpiredOrUsed(res: Response, category?: ProviderCategory) {
  const kw = category ? CATEGORY_KEYWORD[category] : { en: 'JOIN', ur: 'شامل' };
  return res.status(410).json({
    error: `This link has expired or was already used. Send ${kw.en} on WhatsApp again.`,
    error_ur: `یہ لنک ختم ہو چکا ہے یا پہلے استعمال ہو چکا ہے۔ دوبارہ شروع کرنے کے لیے واٹس ایپ پر ${kw.ur} بھیجیں۔`,
  });
}

function sendServiceDisabled(res: Response) {
  return res.status(503).json({
    error: 'Provider sign-up by WhatsApp is not switched on yet. Nothing was saved.',
  });
}

export function mountJoinApi(
  app: Express,
  ctx: ServerContext,
  overrides?: JoinApiOverrides
): void {
  const secret =
    overrides?.secret !== undefined
      ? overrides.secret
      : process.env.ONBOARDING_LINK_SECRET || '';

  // Fail closed without taking the whole server down: a short secret only switches this feature off.
  if (secret.length > 0 && secret.length < MIN_ONBOARDING_SECRET_LENGTH) {
    console.warn(
      `[WhatsApp Join API] off: ONBOARDING_LINK_SECRET must be at least ${MIN_ONBOARDING_SECRET_LENGTH} characters.`
    );
  }

  const now = overrides?.now ?? (() => new Date());

  const joinLimiter: RequestHandler =
    overrides?.rateLimiter ??
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 15,
      store: createSupabaseRateLimitStore({ prefix: 'whatsapp-join' }),
      keyGenerator: (req: Request) =>
        req.ip ? ipKeyGenerator(req.ip) : 'whatsapp-join',
      message: {
        error: 'Too many provider sign-up requests. Please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });

  // appFactory already parses every body with a 1 mb express.json, so a route-level parser would not
  // limit anything. Refuse big bodies by their declared length instead.
  const MAX_SUBMIT_BYTES = 32 * 1024;
  const jsonBodyParser: RequestHandler = (req, res, next) => {
    const declared = Number(req.headers['content-length'] || 0);
    if (Number.isFinite(declared) && declared > MAX_SUBMIT_BYTES) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(413).json({ error: 'The form is too large.', error_ur: 'فارم بہت بڑا ہے۔' });
    }
    // Normally already parsed by appFactory; parse here only when mounted on a bare app (tests).
    if (req.body !== undefined) return next();
    return smallJson(req, res, next);
  };
  const smallJson = express.json({ limit: MAX_SUBMIT_BYTES });

  const resolveRuntimeDeps = () => {
    if (secret.length < MIN_ONBOARDING_SECRET_LENGTH) {
      return null;
    }

    const sb =
      overrides?.sessions !== undefined && overrides?.insertQueueRow !== undefined
        ? null
        : getServerSupabase();

    const sessions =
      overrides?.sessions !== undefined
        ? overrides.sessions
        : sb
          ? new SupabaseOnboardingSessions(sb)
          : null;

    const insertQueueRow =
      overrides?.insertQueueRow !== undefined
        ? overrides.insertQueueRow
        : sb
          ? async (row: HbcsQueueInsertRow): Promise<{ id: string }> => {
              const { data, error } = await sb
                .from('hbcs_onboarding_queue')
                .insert(row)
                .select('id')
                .single();
              if (error || !data?.id) {
                throw new Error(error?.message || 'Insert returned no id.');
              }
              return { id: String(data.id) };
            }
          : null;

    if (!sessions || !insertQueueRow) {
      return null;
    }

    const replyWhatsApp =
      overrides?.replyWhatsApp !== undefined
        ? overrides.replyWhatsApp
        : ctx.rosterServices
          ? (toPhone: string, body: string) => ctx.rosterServices!.reply(toPhone, body, 'proactive')
          : async (toPhone: string, body: string) => {
              await sendMetaWhatsAppAlert({ to: toPhone, text: body });
            };

    const sendAdminAlert = overrides?.sendAdminAlert ?? sendMetaWhatsAppAlert;

    return { sessions, insertQueueRow, replyWhatsApp, sendAdminAlert };
  };

  async function verifyActiveSession(
    token: string,
    sessions: { get(phone: string): Promise<SessionRow | null> },
    currentNow: Date
  ): Promise<
    | {
        ok: true;
        phone: string;
        category: ProviderCategory;
        expiresAt: Date;
        session: SessionRow;
      }
    | { ok: false; category?: ProviderCategory }
  > {
    const parsed = readJoinToken(token, secret, currentNow);
    if (!parsed.ok) {
      return { ok: false };
    }

    const session = await sessions.get(parsed.phone);
    if (!session) {
      return { ok: false, category: parsed.category };
    }
    if (session.opted_out_at !== null) {
      return { ok: false, category: parsed.category };
    }
    if (session.category !== parsed.category) {
      return { ok: false, category: parsed.category };
    }
    if (
      !session.link_nonce_hash ||
      !constantTimeEquals(session.link_nonce_hash, parsed.nonceHash)
    ) {
      return { ok: false, category: parsed.category };
    }
    if (session.link_expires_at) {
      const dbExpiresMs = Date.parse(session.link_expires_at);
      if (
        Number.isFinite(dbExpiresMs) &&
        Math.floor(currentNow.getTime() / 1000) > Math.floor(dbExpiresMs / 1000)
      ) {
        return { ok: false, category: parsed.category };
      }
    }

    return {
      ok: true,
      phone: parsed.phone,
      category: parsed.category,
      expiresAt: parsed.expiresAt,
      session,
    };
  }

  app.get('/api/join/session', joinLimiter, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const runtime = resolveRuntimeDeps();
    if (!runtime) {
      return sendServiceDisabled(res);
    }

    const token = typeof req.query.t === 'string' ? req.query.t : '';
    try {
      const check = await verifyActiveSession(token, runtime.sessions, now());
      if (!check.ok) {
        return sendExpiredOrUsed(res, check.category);
      }
      return res.status(200).json({
        category: check.category,
        phoneMasked: maskPhone(check.phone),
        expiresAt: check.expiresAt.toISOString(),
      });
    } catch (err: any) {
      console.error('[WhatsApp Join API] Session lookup failed:', err?.message || err);
      return res.status(502).json({
        error: 'Could not check this link right now. Please try again.',
        error_ur: 'اس وقت یہ لنک چیک نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔',
      });
    }
  });

  app.post('/api/join/submit', joinLimiter, jsonBodyParser, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const runtime = resolveRuntimeDeps();
    if (!runtime) {
      return sendServiceDisabled(res);
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const token = typeof body.t === 'string' ? body.t : '';
    const fields =
      body.fields && typeof body.fields === 'object' && !Array.isArray(body.fields)
        ? (body.fields as Record<string, unknown>)
        : {};

    const currentNow = now();

    let verified:
      | {
          ok: true;
          phone: string;
          category: ProviderCategory;
          expiresAt: Date;
          session: SessionRow;
        }
      | { ok: false; category?: ProviderCategory };

    try {
      verified = await verifyActiveSession(token, runtime.sessions, currentNow);
    } catch (err: any) {
      console.error('[WhatsApp Join API] Session check failed on submit:', err?.message || err);
      return res.status(502).json({
        error: 'Sign-up was not saved. Please try again.',
        error_ur: 'آپ کا اندراج محفوظ نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔',
      });
    }

    if (!verified.ok) {
      return sendExpiredOrUsed(res, verified.category);
    }

    const validation = validateProviderDetails(verified.category, fields);
    if ('errors' in validation) {
      return res.status(400).json({ errors: validation.errors });
    }

    const nowIso = currentNow.toISOString();
    const coldChainAvailable =
      verified.category === 'Pharmacy_HBCS' &&
      validation.details.cold_chain_available === true;

    let inserted: { id: string };
    try {
      inserted = await runtime.insertQueueRow({
        onboarding_category: verified.category,
        node_id: validation.nodeId,
        entity_name: validation.entityName,
        license_or_council_id: validation.licenceId,
        contact_whatsapp: verified.phone,
        source: 'whatsapp',
        phone_verified_at: nowIso,
        consent_public_at: nowIso,
        consent_text_version: CONSENT_TEXT_VERSION,
        details: validation.details,
        cold_chain_available: coldChainAvailable,
        verification_status: 'Pending_HBCS_Audit',
      });
    } catch (err: any) {
      console.error(
        `[WhatsApp Join API] Queue insert failed for ${maskPhone(verified.phone)}:`,
        err?.message || err
      );
      return res.status(502).json({
        error: 'Sign-up was not saved due to a temporary server problem. Please try again.',
        error_ur: 'عارضی سرور خرابی کی وجہ سے اندراج محفوظ نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔',
      });
    }

    try {
      await runtime.sessions.upsert({
        ...verified.session,
        link_nonce_hash: null,
        link_expires_at: null,
        last_queue_id: inserted.id,
        updated_at: nowIso,
      });
    } catch (err: any) {
      console.error(
        `[WhatsApp Join API] Failed to clear nonce for ${maskPhone(verified.phone)}:`,
        err?.message || err
      );
    }

    const ref = inserted.id.slice(0, 8).toUpperCase();

    const windowOpenedMs = Date.parse(verified.session.window_opened_at);
    const within24h =
      Number.isFinite(windowOpenedMs) &&
      currentNow.getTime() - windowOpenedMs < WINDOW_24H_MS;

    if (within24h && runtime.replyWhatsApp) {
      const confirmationText =
        `Shafi Shifa: we received your details (ref ${ref}). Our team will check your licence on the official register and message you here. ` +
        `شافی شفا: آپ کی تفصیلات موصول ہو گئیں (حوالہ ${ref})۔ ہماری ٹیم سرکاری رجسٹر پر آپ کا لائسنس چیک کر کے یہیں پیغام دے گی۔`;
      try {
        await runtime.replyWhatsApp(verified.phone, confirmationText);
      } catch (err: any) {
        console.error(
          `[WhatsApp Join API] Confirmation reply failed for ${maskPhone(verified.phone)}:`,
          err?.message || err
        );
      }
    }

    try {
      await runtime.sendAdminAlert({
        text: `New WhatsApp provider sign-up: ${verified.category}, node ${validation.nodeId}, "${validation.entityName}". Phone ${maskPhone(verified.phone)}. Licence to check by hand in the HBCS review console.`,
      });
    } catch (err: any) {
      console.error('[WhatsApp Join API] Admin alert failed:', err?.message || err);
    }

    return res.status(201).json({
      ref,
      status: 'Pending_HBCS_Audit',
    });
  });
}
