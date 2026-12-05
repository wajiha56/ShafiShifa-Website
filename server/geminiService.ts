import { GoogleGenAI } from '@google/genai';

/**
 * A slow Gemini call must never hold up a patient (AUDIT-48). After this long we give the same safe fallback
 * as when no key is set. 8 s rather than 4 s: Gemini often needs 3–5 s for a full answer.
 */
export const GEMINI_TIMEOUT_MS = 8000;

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

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export async function analyzeSymptomsWithGemini(input: {
  symptoms: string;
  age?: number;
  gender?: string;
}) {
  const ai = getAiClient();
  if (!ai) {
    return {
      recommendedSpecialty: 'Internal Medicine & Adult Care',
      urgency: 'routine',
      guidance: 'Gemini API key is not configured on the server. Please consult a PMDC-registered physician in Gujranwala or dial Rescue 1122 for emergencies.',
    };
  }

  const response = await withTimeout<{ text?: string }>(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a clinical triage assistant for Shafi Shifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
  }), GEMINI_TIMEOUT_MS, () => ({ text: undefined }));

  return {
    recommendedSpecialty: 'Internal Medicine & Adult Care',
    urgency: 'routine',
    guidance:
      response.text ||
      'Please schedule a clinical review with a PMDC-registered physician. For emergencies in Gujranwala, dial Rescue 1122.',
  };
}

export async function chatWithGemini(
  messages: Array<{ role: 'user' | 'model'; content: string }>,
  roleContext?: string
): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    return 'Shafi Shifa AI clinical assistant is currently in offline guidance mode because GEMINI_API_KEY is not configured. For medical emergencies in Gujranwala, dial Rescue 1122 or visit DHQ Teaching Hospital Civil Lines.';
  }

  const historyText = messages
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const response = await withTimeout<{ text?: string }>(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `System: You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
  }), GEMINI_TIMEOUT_MS, () => ({ text: undefined }));

  return (
    response.text ||
    'The assistant is slow to answer right now. Please try again in a moment. For medical emergencies in Gujranwala, dial Rescue 1122.'
  );
}

export async function summarizeConsultationWithGemini(input: {
  notes: string;
  patientName?: string;
  doctorName?: string;
  specialty?: string;
  stage?: string;
}): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    return `Consultation Summary (${input.specialty || 'Clinical'}): ${input.notes.slice(0, 400)}`;
  }

  const response = await withTimeout<{ text?: string }>(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Summarize these clinical consultation notes into concise SOAP format (Subjective, Objective, Assessment, Plan) without personal identifiers. Specialty: ${input.specialty || 'General'}, Stage: ${input.stage || 'OPD'}.\n\nNotes:\n${input.notes}`,
  }), GEMINI_TIMEOUT_MS, () => ({ text: undefined }));

  return response.text || `Consultation Summary (${input.specialty || 'Clinical'}): ${input.notes.slice(0, 400)}`;
}
