import { GoogleGenAI } from '@google/genai';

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

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `You are a clinical triage assistant for Shafi Shifa Gujranwala. Analyze symptoms and recommend one medical specialty and urgency level (emergency, urgent, routine). Age: ${input.age ?? 'unspecified'}, Gender: ${input.gender ?? 'unspecified'}, Symptoms: ${input.symptoms}`,
  });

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
