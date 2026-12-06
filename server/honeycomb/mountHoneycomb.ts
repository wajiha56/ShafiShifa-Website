import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  GeminiApiError,
  runHoneycombTriageWithGemini,
  validateOnboardingWithGemini,
} from '../geminiService.ts';
import type { ServerContext } from '../serverContext.ts';
import {
  buildSampleTop6,
  COMING_LATER_TEXT,
  getHoneycombNode,
  HONEYCOMB_36_NODES,
  isNodeInPilot,
} from '../../src/data/honeycombNodes.ts';
import { EMERGENCY_NOTICE, hasRedFlag } from './redFlags.ts';
import { sendMetaWhatsAppAlert } from '../metaWhatsAppNotification.ts';
import { maskPhone } from '../admin/queueAdmin.ts';
import { createSupabaseRateLimitStore } from '../security/supabaseRateLimitStore.ts';

function getServerSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

function scrubPii(text: string): string {
  return text
    .replace(/(?:\+?92|0092|0)[\s-]?3\d{2}[\s-]?\d{7}\b/g, '[REDACTED_PHONE]')
    .replace(/\b\d{5}-\d{7}-\d\b|\b\d{13}\b/g, '[REDACTED_CNIC]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]');
}

function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function verifyCronSecret(req: Request, res: Response): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected) {
    res.status(503).json({ error: 'CRON_SECRET is not configured on this server.' });
    return false;
  }
  const authHeader = String(req.headers.authorization || '');
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = String(req.headers['x-cron-secret'] || '').trim();
  const provided = bearer || headerSecret;
  if (!provided || !constantTimeEqual(provided, expected)) {
    res.status(401).json({ error: 'Unauthorized cron trigger.' });
    return false;
  }
  return true;
}

function parseNodeId(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 36) return null;
  return n;
}

const VALID_ONBOARDING_CATEGORIES = new Set(['Gateway_UC', 'Allied_Health', 'Pharmacy_HBCS']);

export function mountHoneycomb(app: Express, ctx: ServerContext) {
  const triageLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    store: createSupabaseRateLimitStore({ prefix: 'gemini-triage' }),
    keyGenerator: (req: Request) => (req.ip ? ipKeyGenerator(req.ip) : 'honeycomb-triage'),
    message: { error: 'Too many triage requests. Please wait a few minutes or call Rescue 1122 for emergencies.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const homeShifaLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    store: createSupabaseRateLimitStore({ prefix: 'home-shifa' }),
    keyGenerator: (req: Request) => (req.ip ? ipKeyGenerator(req.ip) : 'home-shifa'),
    message: { error: 'Too many Home Shifa requests. Please wait a few minutes or call Rescue 1122 for emergencies.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const onboardingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    store: createSupabaseRateLimitStore({ prefix: 'honeycomb-onboarding' }),
    keyGenerator: (req: Request) => (req.ip ? ipKeyGenerator(req.ip) : 'honeycomb-onboarding'),
    message: { error: 'Too many provider sign-up requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // 1. GET /api/honeycomb/nodes — Live 36 nodes or local fallback
  app.get('/api/honeycomb/nodes', ctx.apiLimiter, async (_req, res) => {
    const sb = getServerSupabase();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('honeycomb_nodes')
          .select('node_id, tehsil, uc_code, area_en, area_ur, facility_tier')
          .order('node_id', { ascending: true });
        if (!error && data && data.length > 0) {
          return res.json({ mode: 'live', total_nodes: data.length, nodes: data });
        }
      } catch {
        // fall back to local 36-node dataset
      }
    }
    return res.json({ mode: 'sample', total_nodes: HONEYCOMB_36_NODES.length, nodes: HONEYCOMB_36_NODES });
  });

  // 2. POST /api/triage — Gemini navigation helper: follow-up questions + suggested kind of doctor. No urgency label (rule 9, middle way); red flags via redFlags.ts
  app.post('/api/triage', triageLimiter, async (req, res) => {
    try {
      const nodeId = parseNodeId(req.body?.node_id);
      const rawSymptoms = typeof req.body?.symptoms === 'string' ? req.body.symptoms.trim() : '';
      const language: 'en' | 'ur' = req.body?.language === 'ur' ? 'ur' : 'en';

      if (!nodeId) {
        return res.status(400).json({ error: 'node_id must be an integer between 1 and 36.' });
      }
      if (!rawSymptoms || rawSymptoms.length > 2000) {
        return res.status(400).json({ error: 'symptoms must be a non-empty string of at most 2,000 characters.' });
      }

      const node = getHoneycombNode(nodeId);
      // Middle way (PROMPT 0 rule 9): emergencies are caught by a fixed word list, not by the AI.
      // Checked on the patient's own words, before Gemini, so it works even if Gemini is down or slow.
      const redFlag = hasRedFlag(rawSymptoms);
      const emergency = {
        red_flag: redFlag,
        emergency_notice: redFlag ? EMERGENCY_NOTICE[language] : null,
      };
      const nodeInfo = {
        node_id: nodeId,
        node_area_en: node.area_en,
        node_area_ur: node.area_ur,
        uc_code: node.uc_code,
      };

      let result;
      try {
        result = await runHoneycombTriageWithGemini({
          node_id: nodeId,
          node_label: `${node.area_en} (${node.uc_code}, ${node.tehsil})`,
          symptoms: scrubPii(rawSymptoms),
          language,
        });
      } catch (aiErr) {
        // A red flag must never be hidden behind an AI error: answer with the 1122 notice alone.
        if (redFlag) {
          return res.json({
            ...nodeInfo,
            ...emergency,
            active_service: 'AI_Triage',
            user_message: '',
            triage_data: { follow_up_questions: [], recommended_specialty: '', holistic_guidance: '', medical_disclaimer: '' },
          });
        }
        throw aiErr;
      }

      return res.json({
        ...nodeInfo,
        triage_assessment: result.user_message,
        ...result,
        ...emergency,
      });
    } catch (err: any) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      return res.status(status).json({ error: err?.message || 'AI Triage failed.' });
    }
  });

  // 3. POST /api/honeycomb/validate-onboarding — Gemini field validation & checklist
  app.post('/api/honeycomb/validate-onboarding', triageLimiter, async (req, res) => {
    try {
      const category = String(req.body?.onboarding_category || '');
      const nodeId = parseNodeId(req.body?.node_id);
      if (!VALID_ONBOARDING_CATEGORIES.has(category)) {
        return res.status(400).json({ error: 'Invalid onboarding_category.' });
      }
      if (!nodeId) {
        return res.status(400).json({ error: 'node_id must be an integer between 1 and 36.' });
      }
      const node = getHoneycombNode(nodeId);
      const language: 'en' | 'ur' = req.body?.language === 'ur' ? 'ur' : 'en';
      const result = await validateOnboardingWithGemini({
        onboarding_category: category as 'Gateway_UC' | 'Allied_Health' | 'Pharmacy_HBCS',
        node_id: nodeId,
        node_label: `${node.area_en} (${node.uc_code}, ${node.tehsil})`,
        entity_name: String(req.body?.entity_name || '').trim().slice(0, 150),
        contact_whatsapp: String(req.body?.contact_whatsapp || '').trim().slice(0, 24),
        license_or_council_id: String(req.body?.license_or_council_id || '').trim().slice(0, 80),
        cold_chain_available: Boolean(req.body?.cold_chain_available),
        hbcs_sync_ready: Boolean(req.body?.hbcs_sync_ready),
        extra_notes: String(req.body?.extra_notes || '').trim().slice(0, 400),
        language,
      });
      return res.json(result);
    } catch (err: any) {
      const status = err instanceof GeminiApiError ? err.status : 500;
      return res.status(status).json({ error: err?.message || 'Onboarding validation failed.' });
    }
  });

  // 4. GET /api/top6/:nodeId/:specialty — Strict Top 6 Specialists & Top 6 Facilities
  app.get('/api/top6/:nodeId/:specialty', ctx.apiLimiter, async (req, res) => {
    const nodeId = parseNodeId(req.params.nodeId);
    const specialty = String(req.params.specialty || '').trim().slice(0, 60);
    if (!nodeId || !specialty) {
      return res.status(400).json({ error: 'Valid nodeId (1–36) and specialty are required.' });
    }
    // "Coming later" nodes (outside the current pilot, see isNodeInPilot): no listings yet, not even samples.
    if (!isNodeInPilot(nodeId)) {
      return res.json({
        mode: 'coming_later',
        node_id: nodeId,
        specialty,
        notice: COMING_LATER_TEXT.notice.en,
        notice_ur: COMING_LATER_TEXT.notice.ur,
        top_6_specialists: [],
        top_6_facilities: [],
      });
    }

    const sb = getServerSupabase();
    if (sb) {
      try {
        const [specRes, facRes] = await Promise.all([
          sb
            .from('top6_directory')
            .select('*')
            .eq('node_id', nodeId)
            .eq('specialty', specialty)
            .eq('entity_type', 'Specialist')
            .eq('is_verified', true)
            .order('rank_position', { ascending: true })
            .limit(6),
          sb
            .from('top6_directory')
            .select('*')
            .eq('node_id', nodeId)
            .eq('specialty', specialty)
            .eq('entity_type', 'Facility')
            .eq('is_verified', true)
            .order('rank_position', { ascending: true })
            .limit(6),
        ]);
        const specs = specRes.data ?? [];
        const facs = facRes.data ?? [];
        if (!specRes.error && !facRes.error && (specs.length > 0 || facs.length > 0)) {
          return res.json({
            mode: 'live',
            node_id: nodeId,
            specialty,
            top_6_specialists: specs.slice(0, 6),
            top_6_facilities: facs.slice(0, 6),
          });
        }
      } catch {
        // fall through to sample records
      }
    }

    const sample = buildSampleTop6(nodeId, specialty);
    return res.json({
      mode: 'sample',
      node_id: nodeId,
      specialty,
      top_6_specialists: sample.specialists,
      top_6_facilities: sample.facilities,
    });
  });

  // 5. POST /api/home-shifa — Shafi Home & Home Shifa dispatch booking
  app.post('/api/home-shifa', homeShifaLimiter, async (req, res) => {
    const nodeId = parseNodeId(req.body?.node_id);
    const patientPhone = String(req.body?.patient_phone || '').trim().slice(0, 24);
    const serviceType = String(req.body?.service_type || '').trim().slice(0, 60);
    const preferredSlot = String(req.body?.preferred_slot || '').trim().slice(0, 60);
    const triageUrgency = String(req.body?.triage_urgency || 'Routine').trim().slice(0, 30);

    if (!nodeId || !patientPhone || !serviceType || !preferredSlot) {
      return res.status(400).json({
        error: 'node_id (1–36), patient_phone, service_type, and preferred_slot are required.',
      });
    }
    if (!isNodeInPilot(nodeId)) {
      return res.status(409).json({ error: COMING_LATER_TEXT.notice.en, error_ur: COMING_LATER_TEXT.notice.ur });
    }

    const row = {
      node_id: nodeId,
      patient_phone: patientPhone,
      service_type: serviceType,
      preferred_slot: preferredSlot,
      triage_urgency: triageUrgency,
    };

    // Only a saved booking gets a ticket. No database, or a failed insert, is reported as a failure:
    // a "sample" ticket would make a patient wait for a visit nobody knows about.
    const sb = getServerSupabase();
    if (!sb) {
      return res.status(503).json({ error: 'Home Shifa booking is not switched on yet. Your request was not saved.' });
    }
    try {
      const { data, error } = await sb.from('home_shifa_bookings').insert(row).select('*');
      if (error || !data?.length) {
        return res.status(502).json({ error: 'Your Home Shifa request could not be saved. Please try again.' });
      }
      void sendMetaWhatsAppAlert({
        text:
          `New Home Shifa request: node ${nodeId}, ${serviceType}, ${preferredSlot} ` +
          `(urgency chosen by patient: ${triageUrgency}). Phone ${maskPhone(patientPhone)}. Open /admin/queues.`,
      }).catch(() => undefined);
      return res.status(201).json({ mode: 'live', status: 'Home Shifa Dispatch Requested', booking: data });
    } catch {
      return res.status(502).json({ error: 'Your Home Shifa request could not be saved. Please try again.' });
    }
  });

  // 6. POST /api/onboarding — Gateway UC, Allied Health, & Pharmacy HBCS onboarding
  app.post('/api/onboarding', onboardingLimiter, async (req, res) => {
    const category = String(req.body?.onboarding_category || '');
    const nodeId = parseNodeId(req.body?.node_id);
    const entityName = String(req.body?.entity_name || '').trim().slice(0, 150);
    const contactWhatsapp = String(req.body?.contact_whatsapp || '').trim().slice(0, 24);
    const licenseId = String(req.body?.license_or_council_id || '').trim().slice(0, 80);

    if (!VALID_ONBOARDING_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'onboarding_category must be Gateway_UC, Allied_Health, or Pharmacy_HBCS.' });
    }
    if (!nodeId || !entityName || !contactWhatsapp || !licenseId) {
      return res.status(400).json({
        error: 'node_id (1–36), entity_name, contact_whatsapp, and license_or_council_id are required.',
      });
    }
    if (!isNodeInPilot(nodeId)) {
      return res.status(409).json({ error: COMING_LATER_TEXT.notice.en, error_ur: COMING_LATER_TEXT.notice.ur });
    }

    const row = {
      onboarding_category: category,
      node_id: nodeId,
      entity_name: entityName,
      contact_whatsapp: contactWhatsapp,
      license_or_council_id: licenseId,
      cold_chain_available: Boolean(req.body?.cold_chain_available),
      hbcs_sync_ready: Boolean(req.body?.hbcs_sync_ready),
    };

    // Only a saved sign-up gets a confirmation ID. No database, or a failed insert, is a failure:
    // a "sample" ID would make a provider believe they are in the audit queue when nobody has them.
    const sb = getServerSupabase();
    if (!sb) {
      return res.status(503).json({ error: 'Provider sign-up is not switched on yet. Your details were not saved.' });
    }
    try {
      const { data, error } = await sb.from('hbcs_onboarding_queue').insert(row).select('*');
      if (error || !data?.length) {
        return res.status(502).json({ error: 'Your sign-up could not be saved. Please try again.' });
      }
      void sendMetaWhatsAppAlert({
        text:
          `New provider sign-up: ${category}, node ${nodeId}, "${entityName}". ` +
          `WhatsApp ${maskPhone(contactWhatsapp)}. Licence/council ID to verify by hand.`,
      }).catch(() => undefined);
      return res.status(201).json({
        mode: 'live',
        status: 'Submitted to Honeybee Code Studio Audit Queue',
        record: data,
      });
    } catch {
      return res.status(502).json({ error: 'Your sign-up could not be saved. Please try again.' });
    }
  });

  // 7. POST /api/cron/9am-downgrade — Auto-downgrade unconfirmed clinics to Slate Gray (protected by CRON_SECRET)
  app.post('/api/cron/9am-downgrade', async (req, res) => {
    if (!verifyCronSecret(req, res)) return;
    const sb = getServerSupabase();
    if (!sb) {
      return res.status(503).json({ error: 'Supabase service credentials not configured.' });
    }
    try {
      const { data, error } = await sb
        .from('top6_directory')
        .update({ live_status_color: 'Slate Gray' })
        .neq('live_status_color', 'Crimson')
        .select('id');
      if (error) return res.status(500).json({ error: 'Failed to execute 9:00 AM auto-downgrade.' });
      return res.json({
        message: '9:00 AM Auto-Downgrade executed',
        updated_count: (data ?? []).length,
      });
    } catch {
      return res.status(500).json({ error: 'Failed to execute 9:00 AM auto-downgrade.' });
    }
  });

  // 8. POST /api/cron/830am-checkin — Daily 8:30 AM WhatsApp Emerald check-in trigger (protected by CRON_SECRET)
  app.post('/api/cron/830am-checkin', async (req, res) => {
    if (!verifyCronSecret(req, res)) return;
    const sb = getServerSupabase();
    const token = process.env.WHATSAPP_ACCESS_TOKEN || process.env.META_ACCESS_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.META_PHONE_NUMBER_ID;
    const graphVer = process.env.WHATSAPP_GRAPH_API_VERSION || process.env.META_GRAPH_API_VERSION || 'v21.0';

    if (!sb || !token || !phoneId) {
      return res.status(503).json({ error: 'Supabase or Meta WhatsApp credentials are not configured.' });
    }

    try {
      const { data, error } = await sb
        .from('top6_directory')
        .select('id, name, node_id, contact_whatsapp')
        .eq('is_verified', true)
        .not('contact_whatsapp', 'is', null);
      if (error) return res.status(500).json({ error: 'Failed to read verified clinics.' });

      const clinics = data ?? [];
      let sentCount = 0;
      const errors: Array<{ id: string; status: number }> = [];

      for (const clinic of clinics) {
        const phone = String(clinic.contact_whatsapp || '').trim();
        if (!phone) continue;
        const resp = await fetch(`https://graph.facebook.com/${graphVer}/${phoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: phone,
            type: 'interactive',
            interactive: {
              type: 'button',
              header: { type: 'text', text: 'Shafi Shifa • Daily 8:30 AM Check-In' },
              body: {
                text: `Assalam-o-Alaikum *${clinic.name}* (Node ${clinic.node_id}),\n\nTap below before *9:00 AM* to keep your live OPD status *EMERALD GREEN* for online patient tokens today.`,
              },
              footer: { text: 'Honeybee Code Studio • Gujranwala Network' },
              action: {
                buttons: [
                  {
                    type: 'reply',
                    reply: {
                      id: `CONFIRM_EMERALD_${clinic.id}`,
                      title: 'Confirm Emerald Status',
                    },
                  },
                ],
              },
            },
          }),
        });
        if (resp.ok) sentCount += 1;
        else errors.push({ id: String(clinic.id), status: resp.status });
      }

      return res.json({
        status: '8:30 AM Check-In Broadcast Complete',
        total_verified_clinics: clinics.length,
        messages_sent: sentCount,
        errors,
      });
    } catch {
      return res.status(500).json({ error: 'Failed to send 8:30 AM check-in messages.' });
    }
  });
}
