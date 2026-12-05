import { GoogleGenAI } from '@google/genai';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

// analyzeSymptomsWithGemini was removed: it picked a specialty and urgency from symptoms, and Shafi Shifa
// is not a diagnostic tool (PROMPT 0 rule 9). It had no callers. See git history if it is ever needed.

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

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `System: You are Shafi Shifa's clinical navigation assistant for Gujranwala Division (${roleContext || 'patient'}). Provide concise, safe guidance in English or Urdu without diagnosing definitively. Direct red-flag emergencies to Rescue 1122.\n\n${historyText}`,
  });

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

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Summarize these clinical consultation notes into concise SOAP format (Subjective, Objective, Assessment, Plan) without personal identifiers. Specialty: ${input.specialty || 'General'}, Stage: ${input.stage || 'OPD'}.\n\nNotes:\n${input.notes}`,
  });

  return response.text || 'Summary unavailable.';
}
