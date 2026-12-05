import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

/**
 * A slow Gemini call must never hold up a patient (AUDIT-48).
 */
export const GEMINI_TIMEOUT_MS = 8000;

const PRIMARY_MODEL = 'gemini-4-hydrogen';

const ALLOWED_ROLE_CONTEXTS = new Set([
  'patient',
  'doctor',
  'pharmacy',
  'lab',
  'caregiver',
  'female',
  'male',
  'child',
]);

export function sanitizeRoleContext(rawRole?: string): string {
  if (!rawRole || typeof rawRole !== 'string') return 'patient';
  const normalized = rawRole.trim().toLowerCase();
  if (ALLOWED_ROLE_CONTEXTS.has(normalized)) return normalized;
  const firstToken = normalized.split(/[\s(]/)[0];
  if (ALLOWED_ROLE_CONTEXTS.has(firstToken)) return firstToken;
  return 'patient';
}

export async function withTimeout<T>(work: Promise<T>, ms: number, fallback: () => T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback()), ms);
  });
  try {
    return await Promise.race([work.catch(() => fallback()), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class GeminiApiError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = status;
  }
}


/**
 * Daily spending cap on Gemini (GAP-17). Per-IP rate limits stop one abuser, but bots rotating IPs could
 * still run up a large bill overnight. After GEMINI_DAILY_CALL_LIMIT calls in a Pakistan day (default 1500)
 * every AI feature falls back to its safe non-AI answer until midnight PKT.
 * Counted per server instance: with N instances the real ceiling is N × the limit.
 */
const DEFAULT_GEMINI_DAILY_CALL_LIMIT = 1500;
const geminiBudget = { day: '', used: 0 };

export function geminiDailyLimit(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.GEMINI_DAILY_CALL_LIMIT);
  return Number.isInteger(n) && n > 0 ? n : DEFAULT_GEMINI_DAILY_CALL_LIMIT;
}

/** Pakistan date (UTC+5, no daylight saving) so the budget resets at local midnight. */
function pktDay(now: Date): string {
  return new Date(now.getTime() + 5 * 3600_000).toISOString().slice(0, 10);
}

/** Uses one call from today's budget; false when the budget is spent. */
export function takeGeminiBudget(now: Date = new Date(), limit: number = geminiDailyLimit()): boolean {
  const day = pktDay(now);
  if (geminiBudget.day !== day) {
    geminiBudget.day = day;
    geminiBudget.used = 0;
  }
  if (geminiBudget.used >= limit) return false;
  geminiBudget.used += 1;
  return true;
}

/** For tests only. */
export function resetGeminiBudgetForTests(): void {
  geminiBudget.day = '';
  geminiBudget.used = 0;
}

function assertGeminiBudget(): void {
  if (!takeGeminiBudget()) {
    throw new GeminiApiError(
      "The AI assistant has reached today's limit. Please use doctor search, or try again tomorrow. For emergencies in Gujranwala, dial Rescue 1122.",
      503
    );
  }
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractStatusCode(err: unknown): number | null {
  const anyErr = err as { status?: number; code?: number; statusCode?: number };
  const status = anyErr?.status ?? anyErr?.statusCode ?? anyErr?.code;
  return typeof status === 'number' && status >= 400 && status < 600 ? status : null;
}

// analyzeSymptomsWithGemini was removed: Shafi Shifa is a navigation tool, not a diagnostic tool.

export async function chatWithGemini(
  messages: Array<{ role: 'user' | 'model'; content: string }>,
  roleContext?: string
): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    throw new GeminiApiError(
      'AI assistant is temporarily unavailable because GEMINI_API_KEY is not configured. For emergencies in Gujranwala, dial Rescue 1122.',
      503
    );
  }
  assertGeminiBudget();

  const safeRole = sanitizeRoleContext(roleContext);
  const contents = messages.slice(-12).map((m) => ({
    role: m.role === 'model' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').trim().slice(0, 1500) }],
  }));

  let apiErr: unknown = null;
  const response = await withTimeout<{ text?: string }>(
    ai.models
      .generateContent({
        model: PRIMARY_MODEL,
        contents,
        config: {
          systemInstruction:
            `You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (audience: ${safeRole}). ` +
            `Respond concisely (under 150 words) in English or Urdu matching the user's language. ` +
            `Never diagnose conditions or prescribe medications. ` +
            `Direct urgent red-flag emergencies immediately to Rescue 1122 or DHQ Teaching Hospital Civil Lines.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
      .catch((err) => {
        apiErr = err;
        throw err;
      }),
    GEMINI_TIMEOUT_MS,
    () => ({ text: undefined })
  );

  if (apiErr) {
    const status = extractStatusCode(apiErr);
    if (status === 400 || status === 401 || status === 403 || status === 429) {
      throw new GeminiApiError(
        status === 429
          ? 'AI assistant rate limit reached. Please wait a moment and try again.'
          : 'AI assistant configuration error. Please contact support or dial Rescue 1122 for emergencies.',
        status
      );
    }
    console.error('[Gemini chatWithGemini error]:', apiErr);
  }

  return (
    response.text ||
    'The assistant is taking longer than usual right now. Please try again in a moment. For medical emergencies in Gujranwala, dial Rescue 1122.'
  );
}

export interface SoapSummary {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  redFlags: string[];
  formatted: string;
}

export async function summarizeConsultationWithGemini(input: {
  notes: string;
  patientName?: string;
  doctorName?: string;
  specialty?: string;
  stage?: string;
}): Promise<SoapSummary> {
  const ai = getAiClient();
  if (!ai) {
    throw new GeminiApiError('Consultation summarization requires GEMINI_API_KEY to be configured.', 503);
  }
  assertGeminiBudget();

  const safeSpecialty = String(input.specialty || 'General').trim().slice(0, 80);
  const safeStage = String(input.stage || 'OPD').trim().slice(0, 40);
  const safeNotes = String(input.notes || '').trim().slice(0, 8000);

  let apiErr: unknown = null;
  const response = await withTimeout<{ text?: string }>(
    ai.models
      .generateContent({
        model: PRIMARY_MODEL,
        contents: `Specialty: ${safeSpecialty}\nStage: ${safeStage}\n\nConsultation Notes:\n${safeNotes}`,
        config: {
          systemInstruction:
            'You are a clinical documentation scribe. Summarize the consultation notes into concise SOAP JSON fields without any personal identifiers (no names, phones, CNICs, or emails). Only include facts present in the notes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjective: { type: Type.STRING, description: 'Patient-reported symptoms and history.' },
              objective: { type: Type.STRING, description: 'Observed vitals, exam findings, or lab results.' },
              assessment: { type: Type.STRING, description: 'Clinician documented impression or differential.' },
              plan: { type: Type.STRING, description: 'Documented next steps, tests, or follow-up.' },
              redFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Any red-flag warnings documented for return precautions.',
              },
            },
            required: ['subjective', 'objective', 'assessment', 'plan', 'redFlags'],
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
      .catch((err) => {
        apiErr = err;
        throw err;
      }),
    GEMINI_TIMEOUT_MS,
    () => ({ text: undefined })
  );

  if (apiErr) {
    const status = extractStatusCode(apiErr) ?? 502;
    throw new GeminiApiError('Failed to summarize consultation notes via Gemini.', status);
  }

  const raw = (response.text || '').trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const subjective = String(parsed.subjective || 'Not documented.');
      const objective = String(parsed.objective || 'Not documented.');
      const assessment = String(parsed.assessment || 'Not documented.');
      const plan = String(parsed.plan || 'Not documented.');
      const redFlags = Array.isArray(parsed.redFlags)
        ? parsed.redFlags.map((x: unknown) => String(x)).slice(0, 10)
        : [];
      const formatted = [
        `S: ${subjective}`,
        `O: ${objective}`,
        `A: ${assessment}`,
        `P: ${plan}`,
        redFlags.length ? `Red Flags: ${redFlags.join('; ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      return { subjective, objective, assessment, plan, redFlags, formatted };
    } catch {
      // Fall through to plain text formatting if JSON parsing fails
    }
  }

  const fallbackText = `Consultation Summary (${safeSpecialty}): ${safeNotes.slice(0, 400)}`;
  return {
    subjective: fallbackText,
    objective: 'Not documented.',
    assessment: 'Not documented.',
    plan: 'Not documented.',
    redFlags: [],
    formatted: fallbackText,
  };
}

export interface ExtractedPrescription {
  medicines: Array<{ name: string; dosage: string; frequency: string }>;
  doctorName: string | null;
  notes: string;
  disclaimer: string;
}

export async function extractPrescriptionWithGemini(input: {
  base64Data: string;
  mimeType: string;
}): Promise<ExtractedPrescription> {
  const ai = getAiClient();
  if (!ai) {
    throw new GeminiApiError('Prescription OCR requires GEMINI_API_KEY to be configured.', 503);
  }
  assertGeminiBudget();

  let apiErr: unknown = null;
  const response = await withTimeout<{ text?: string }>(
    ai.models
      .generateContent({
        model: PRIMARY_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: input.mimeType,
                data: input.base64Data,
              },
            },
            {
              text: 'Extract legible medicine names, dosages, frequency, and prescriber name (if visible) from this prescription image or PDF. Do not invent medicines if illegible.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a pharmacy intake OCR helper. Transcribe only clearly legible prescription lines into structured JSON. If text is blurry or unclear, note that pharmacist verification is required.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              medicines: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    dosage: { type: Type.STRING },
                    frequency: { type: Type.STRING },
                  },
                  required: ['name', 'dosage', 'frequency'],
                },
              },
              doctorName: { type: Type.STRING },
              notes: { type: Type.STRING },
            },
            required: ['medicines', 'notes'],
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
      .catch((err) => {
        apiErr = err;
        throw err;
      }),
    12000,
    () => ({ text: undefined })
  );

  if (apiErr) {
    const status = extractStatusCode(apiErr) ?? 502;
    throw new GeminiApiError('Unable to read prescription image right now.', status);
  }

  const disclaimer = 'Automated text preview only — a licensed ShafiPharm pharmacist verifies every prescription before dispatch.';
  const raw = (response.text || '').trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const medicines = Array.isArray(parsed.medicines)
        ? parsed.medicines.slice(0, 30).map((m: any) => ({
            name: String(m?.name || '').trim().slice(0, 120),
            dosage: String(m?.dosage || '').trim().slice(0, 80),
            frequency: String(m?.frequency || '').trim().slice(0, 80),
          })).filter((m: any) => m.name)
        : [];
      return {
        medicines,
        doctorName: typeof parsed.doctorName === 'string' && parsed.doctorName.trim()
          ? parsed.doctorName.trim().slice(0, 120)
          : null,
        notes: typeof parsed.notes === 'string' ? parsed.notes.trim().slice(0, 400) : '',
        disclaimer,
      };
    } catch {
      // fall through
    }
  }

  return {
    medicines: [],
    doctorName: null,
    notes: 'Prescription image could not be auto-read. Please attach it or type medicine notes for pharmacist review.',
    disclaimer,
  };
}

/**
 * Middle way (chosen 2026-12-05, PROMPT 0 rule 9): the AI asks follow-up questions and suggests which
 * kind of doctor to see. It does NOT label urgency or decide whether home care is safe; emergencies are
 * caught by a fixed word list (server/honeycomb/redFlags.ts) that always shows "Call Rescue 1122".
 */
export interface HoneycombTriageResult {
  active_service: 'AI_Triage';
  user_message: string;
  triage_data: {
    follow_up_questions: string[];
    /** A suggestion of which kind of doctor to see. Empty when the AI gave none (never a default). */
    recommended_specialty: string;
    holistic_guidance: string;
    medical_disclaimer: string;
  };
}

export async function runHoneycombTriageWithGemini(input: {
  node_id: number;
  node_label: string;
  symptoms: string;
  language: 'en' | 'ur';
}): Promise<HoneycombTriageResult> {
  const ai = getAiClient();
  if (!ai) {
    throw new GeminiApiError(
      'AI Triage requires GEMINI_API_KEY to be configured on the server. For emergencies in Gujranwala, dial Rescue 1122.',
      503
    );
  }
  assertGeminiBudget();

  const langRule =
    input.language === 'ur'
      ? 'Respond in plain, compassionate Nastaliq Urdu only (keep Shafi Shifa, Home Shifa, and Honeybee Code Studio in English; never use Hindi or Devanagari).'
      : 'Respond in plain, compassionate English only (never use Hindi or Devanagari).';

  let apiErr: unknown = null;
  const response = await withTimeout<{ text?: string }>(
    ai.models
      .generateContent({
        model: PRIMARY_MODEL,
        contents: `Node: Node ${input.node_id} (${input.node_label})\nPatient Symptoms:\n${input.symptoms}`,
        config: {
          systemInstruction:
            `You are the Shafi Shifa navigation helper (built by Honeybee Code Studio) serving 36 Union Council nodes across Gujranwala Division. ${langRule} ` +
            'You help a patient find the right kind of doctor. You are not a doctor and you do not triage. ' +
            'Ask 3–4 short follow-up questions a doctor would want answered (how long, how bad, what makes it better or worse). ' +
            'Suggest one kind of doctor the patient could see (e.g. Cardiology, General Medicine, Pediatrics, Gynecology, Orthopedics, ENT, Dermatology), as a suggestion only. ' +
            'Do NOT say how urgent it is, do NOT say it can wait, and do NOT say it is safe to manage at home. ' +
            'Provide one concise, comforting holistic physical-mental-spiritual wellness note in plain layman language. ' +
            'Never diagnose conditions or prescribe doses. Always include a clear disclaimer that this is not medical advice and to call Rescue 1122 in an emergency.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              user_message: { type: Type.STRING },
              follow_up_questions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommended_specialty: { type: Type.STRING },
              holistic_guidance: { type: Type.STRING },
              medical_disclaimer: { type: Type.STRING },
            },
            required: [
              'user_message',
              'follow_up_questions',
              'recommended_specialty',
              'holistic_guidance',
              'medical_disclaimer',
            ],
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
      .catch((err) => {
        apiErr = err;
        throw err;
      }),
    10000,
    () => ({ text: undefined })
  );

  if (apiErr) {
    const status = extractStatusCode(apiErr) ?? 502;
    throw new GeminiApiError(
      status === 429
        ? 'AI Triage rate limit reached. Please wait a moment and try again.'
        : 'Unable to reach Gemini AI Triage right now. For emergencies, call Rescue 1122.',
      status
    );
  }

  const raw = (response.text || '').trim();
  if (!raw) {
    throw new GeminiApiError('AI Triage timed out. Please try again or call Rescue 1122 for emergencies.', 504);
  }

  try {
    const parsed = JSON.parse(raw);
    // Only the fields below are passed on; anything else the model adds (an urgency label, say) is dropped.
    return {
      active_service: 'AI_Triage',
      user_message: String(parsed.user_message || '').trim(),
      triage_data: {
        follow_up_questions: Array.isArray(parsed.follow_up_questions)
          ? parsed.follow_up_questions.map((q: unknown) => String(q).trim()).filter(Boolean).slice(0, 4)
          : [],
        recommended_specialty: typeof parsed.recommended_specialty === 'string' ? parsed.recommended_specialty.trim() : '',
        holistic_guidance: String(parsed.holistic_guidance || '').trim(),
        medical_disclaimer:
          String(parsed.medical_disclaimer || '').trim() ||
          'Navigation support only — not a medical diagnosis. In an emergency call Rescue 1122.',
      },
    };
  } catch {
    throw new GeminiApiError('AI Triage returned an unreadable response. Please retry.', 502);
  }
}

export interface OnboardingValidationResult {
  verification_status: 'Ready_for_HBCS_Review' | 'Incomplete_Info';
  summary: string;
  missing_fields: string[];
  checklist: string[];
}

export async function validateOnboardingWithGemini(input: {
  onboarding_category: 'Gateway_UC' | 'Allied_Health' | 'Pharmacy_HBCS';
  node_id: number;
  node_label: string;
  entity_name: string;
  contact_whatsapp: string;
  license_or_council_id: string;
  cold_chain_available?: boolean;
  hbcs_sync_ready?: boolean;
  extra_notes?: string;
  language: 'en' | 'ur';
}): Promise<OnboardingValidationResult> {
  const ai = getAiClient();
  if (!ai) {
    throw new GeminiApiError(
      'AI onboarding validation requires GEMINI_API_KEY to be configured on the server.',
      503
    );
  }
  assertGeminiBudget();

  const langRule =
    input.language === 'ur'
      ? 'Respond in clear Nastaliq Urdu (keep Shafi Shifa, Home Shifa, HBCS, PMDC, PHC, and Honeybee Code Studio in English; never use Hindi or Devanagari).'
      : 'Respond in clear English (never use Hindi or Devanagari).';

  let apiErr: unknown = null;
  const response = await withTimeout<{ text?: string }>(
    ai.models
      .generateContent({
        model: PRIMARY_MODEL,
        contents: JSON.stringify({
          category: input.onboarding_category,
          node_id: input.node_id,
          node_label: input.node_label,
          entity_name: input.entity_name,
          has_whatsapp: Boolean(input.contact_whatsapp.trim()),
          license_or_council_id: input.license_or_council_id,
          cold_chain_available: Boolean(input.cold_chain_available),
          hbcs_sync_ready: Boolean(input.hbcs_sync_ready),
          extra_notes: input.extra_notes || '',
        }),
        config: {
          systemInstruction:
            `You are the Honeybee Code Studio (HBCS) onboarding verification assistant for Shafi Shifa in Gujranwala Division. ${langRule} ` +
            'Check the submitted onboarding payload for completeness (Node 1–36, entity name, valid WhatsApp contact, PMDC/PHC/council/drug license ID, and cold-chain/WhatsApp sync for pharmacies). ' +
            'Return structured JSON with verification_status ("Ready_for_HBCS_Review" or "Incomplete_Info"), a brief summary, any missing_fields, and a 3–5 step verification checklist.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verification_status: {
                type: Type.STRING,
                enum: ['Ready_for_HBCS_Review', 'Incomplete_Info'],
              },
              summary: { type: Type.STRING },
              missing_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
              checklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['verification_status', 'summary', 'missing_fields', 'checklist'],
          },
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
      .catch((err) => {
        apiErr = err;
        throw err;
      }),
    10000,
    () => ({ text: undefined })
  );

  if (apiErr) {
    const status = extractStatusCode(apiErr) ?? 502;
    throw new GeminiApiError('Unable to run Gemini onboarding validation right now.', status);
  }

  const raw = (response.text || '').trim();
  if (!raw) {
    throw new GeminiApiError('Onboarding validation timed out. Please retry.', 504);
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      verification_status:
        parsed.verification_status === 'Ready_for_HBCS_Review' ? 'Ready_for_HBCS_Review' : 'Incomplete_Info',
      summary: String(parsed.summary || '').trim(),
      missing_fields: Array.isArray(parsed.missing_fields)
        ? parsed.missing_fields.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 8)
        : [],
      checklist: Array.isArray(parsed.checklist)
        ? parsed.checklist.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 6)
        : [],
    };
  } catch {
    throw new GeminiApiError('Onboarding validation returned an unreadable response.', 502);
  }
}

