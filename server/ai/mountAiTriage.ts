import type { Express } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { chatWithGemini, summarizeConsultationWithGemini } from '../geminiService.ts';
import type { ServerContext } from '../serverContext.ts';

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
      if (!notes || typeof notes !== 'string') {
        return res.status(400).json({ success: false, error: 'Clinical consultation notes are required.' });
      }
      // Scrub any personal identity numbers or phone strings from clinical notes
      const sanitizedNotes = notes.replace(/\b(?:03\d{9}|[0-9]{5}-[0-9]{7}-[0-9])\b/g, '[REDACTED]');
      const summary = await summarizeConsultationWithGemini({
        notes: sanitizedNotes,
        patientName: undefined, // Enforce zero-trust patient redaction
        doctorName: doctorName ? String(doctorName).slice(0, 100) : undefined,
        specialty: specialty ? String(specialty).slice(0, 100) : undefined,
        stage: stage ? String(stage).slice(0, 50) : undefined,
      });
      res.json({ success: true, summary });
    } catch (err: any) {
      console.error('[Consultation Scribe Route Error]:', err);
      res.status(500).json({ success: false, error: err?.message || 'Failed to process consultation notes.' });
    }
  });

  const geminiChatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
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
        if (typeof m.content !== 'string' || m.content.length > 2000) {
          return res.status(400).json({
            success: false,
            error: 'Each message content must be a string of at most 2000 characters.',
          });
        }
      }

      const response = typeof role === 'string' && role.trim()
        ? await chatWithGemini(messages, role.trim())
        : await chatWithGemini(messages);

      return res.json({ success: true, response });
    } catch (err: any) {
      console.error('[Gemini Chat Route Error]:', err);
      return res.status(500).json({ success: false, error: 'Failed to process chat request' });
    }
  });
}
