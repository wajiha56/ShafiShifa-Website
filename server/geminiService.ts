import { GoogleGenAI } from '@google/genai';

/** Longest wait for Gemini before answering with the calm fallback (GEMINI_TIMEOUT_MS, default 10 s). */
export const GEMINI_TIMEOUT_MS = Math.max(1000, Number(process.env.GEMINI_TIMEOUT_MS) || 10_000);

export class GeminiTimeoutError extends Error {
  constructor(ms: number) {
    super(`Gemini did not answer within ${ms} ms`);
    this.name = 'GeminiTimeoutError';
  }
}

/** Resolves with the call's result, or rejects with GeminiTimeoutError after `ms`. */
export function withTimeout<T>(call: Promise<T>, ms: number = GEMINI_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new GeminiTimeoutError(ms)), ms);
  });
  return Promise.race([call, timeout]).finally(() => clearTimeout(timer));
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

  const response = await withTimeout(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a clinical triage assistant for Shafi Shifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
  }));

  return {
    recommendedSpecialty: 'Internal Medicine & Adult Care',
    urgency: 'routine',
    guidance: response.text || 'Please schedule a clinical review.',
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

  let response;
  try {
    response = await withTimeout(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `System: You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
    }));
  } catch (err) {
    if (err instanceof GeminiTimeoutError) {
      return 'The assistant is slow to answer right now. Please try again in a minute. For a medical emergency, call Rescue 1122. / معاون اس وقت جواب دینے میں دیر کر رہا ہے، ایک منٹ بعد دوبارہ کوشش کریں۔ ہنگامی صورت میں ریسکیو 1122 پر کال کریں۔';
    }
    throw err;
  }

  return response.text || 'Unable to generate a response right now.';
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

  let response;
  try {
    response = await withTimeout(ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Summarize these clinical consultation notes into concise SOAP format (Subjective, Objective, Assessment, Plan) without personal identifiers. Specialty: ${input.specialty || 'General'}, Stage: ${input.stage || 'OPD'}.\n\nNotes:\n${input.notes}`,
    }));
  } catch (err) {
    if (err instanceof GeminiTimeoutError) {
      return `Summary not ready (the AI took too long). Notes as entered (${input.specialty || 'Clinical'}): ${input.notes.slice(0, 400)}`;
    }
    throw err;
  }

  return response.text || 'Summary unavailable.';
}
