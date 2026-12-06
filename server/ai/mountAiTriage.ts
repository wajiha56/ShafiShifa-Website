import type { Express } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import {
  chatWithGemini,
  GeminiApiError,
  sanitizeRoleContext,
  summarizeConsultationWithGemini,
} from '../geminiService.ts';
import type { ServerContext } from '../serverContext.ts';
import { createSupabaseRateLimitStore } from '../security/supabaseRateLimitStore.ts';

function scrubPakistaniPii(text: string): string {
  return text
    // Pakistani mobile numbers: +92 3xx..., 0092 3xx..., 03xx-xxxxxxx, 03xxxxxxxxx
    .replace(/(?:\+?92|0092|0)[\s-]?3\d{2}[\s-]?\d{7}\b/g, '[REDACTED_PHONE]')
    // Pakistani CNIC: 12345-1234567-1 or 13 consecutive digits
    .replace(/\b\d{5}-\d{7}-\d\b|\b\d{13}\b/g, '[REDACTED_CNIC]')
    // Email addresses
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]');
}

/**
 * Gemini routes: consultation summaries for clinicians and the signed-in chat.
 * The symptom diagnostic route stays switched off: Shafi Shifa is not a diagnostic tool.
 */
export function mountAiTriage(app: Express, ctx: ServerContext) {
  const { requireFirebaseAuth, requireClinicianOrAdmin, requireAppCheck, geminiSummarizeLimiter } = ctx;
  app.post('/api/gemini/symptom-diagnostic', async (req, res) => {
    res.status(403).json({ success: false, error: 'AI Symptom Diagnostic is currently disabled by feature flag.' });
  });

  // API: Gemini Consultation Summarization (Protected with clinician/admin role + per-user rate limit)
  app.post('/api/gemini/summarize-consultation', requireClinicianOrAdmin, geminiSummarizeLimiter, async (req: any, res) => {
    try {
      const { notes, doctorName, specialty, stage } = req.body || {};
      if (!notes || typeof notes !== 'string' || !notes.trim()) {
        return res.status(400).json({ success: false, error: 'Clinical consultation notes are required.' });
      }
      if (notes.length > 8000) {
        return res.status(400).json({ success: false, error: 'Consultation notes must be at most 8,000 characters.' });
      }

      // Scrub personal identity numbers, phone numbers, and emails from clinical notes
      const sanitizedNotes = scrubPakistaniPii(notes);
      const soap = await summarizeConsultationWithGemini({
        notes: sanitizedNotes,
        patientName: undefined, // Enforce zero-trust patient redaction
        doctorName: doctorName ? String(doctorName).slice(0, 100) : undefined,
        specialty: specialty ? String(specialty).slice(0, 100) : undefined,
        stage: stage ? String(stage).slice(0, 50) : undefined,
      });
      res.json({ success: true, summary: soap.formatted, soap });
    } catch (err: any) {
      console.error('[Consultation Scribe Route Error]:', err);
      const status = err instanceof GeminiApiError ? err.status : 500;
      res.status(status).json({ success: false, error: err?.message || 'Failed to process consultation notes.' });
    }
  });

  const geminiChatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    store: createSupabaseRateLimitStore({ prefix: 'gemini-chat' }),
    keyGenerator: (req: any) => req.user?.uid || (req.ip ? ipKeyGenerator(req.ip) : 'gemini-chat-user'),
    message: { success: false, error: 'Too many chat requests. Please wait a few minutes.' },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // API: Gemini Multi-Turn Chat (Protected with requireAppCheck + requireFirebaseAuth + per-user rate limit)
  app.post('/api/gemini/chat', requireAppCheck, requireFirebaseAuth, geminiChatLimiter, async (req: any, res) => {
    try {
      const { messages, role } = req.body || {};

      if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
        return res.status(400).json({
          success: false,
          error: 'Messages must be an array between 1 and 20 items.',
        });
      }

      for (const m of messages) {
        if (!m || (m.role !== 'user' && m.role !== 'model')) {
          return res.status(400).json({
            success: false,
            error: 'Each message must have a role of "user" or "model".',
          });
        }
        if (typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2000) {
          return res.status(400).json({
            success: false,
            error: 'Each message content must be a non-empty string of at most 2000 characters.',
          });
        }
      }

      const safeRole = sanitizeRoleContext(typeof role === 'string' ? role : undefined);
      const response = await chatWithGemini(messages, safeRole);

      return res.json({ success: true, response });
    } catch (err: any) {
      console.error('[Gemini Chat Route Error]:', err);
      const status = err instanceof GeminiApiError ? err.status : 500;
      return res.status(status).json({ success: false, error: err?.message || 'Failed to process chat request' });
    }
  });
}
