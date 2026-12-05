// @vitest-environment node
// Middle way for the Honeycomb AI helper (chosen 2026-12-05, PROMPT 0 rule 9):
// the AI asks questions and suggests a kind of doctor; it never labels urgency or says home care is safe.
// Emergencies are caught by a fixed word list that always shows "Call 1122".
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import express, { type RequestHandler } from 'express';

const gemini = vi.hoisted(() => ({ generateContent: vi.fn() }));
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent: gemini.generateContent };
  },
  ThinkingLevel: { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' },
  Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY', BOOLEAN: 'BOOLEAN', NUMBER: 'NUMBER', INTEGER: 'INTEGER' },
}));

import { EMERGENCY_NOTICE, hasRedFlag } from '../../server/honeycomb/redFlags';
import { runHoneycombTriageWithGemini } from '../../server/geminiService';
import { mountHoneycomb } from '../../server/honeycomb/mountHoneycomb';
import type { ServerContext } from '../../server/serverContext';

const ROOT = path.resolve(__dirname, '../..');
const savedKey = process.env.GEMINI_API_KEY;

beforeEach(() => {
  process.env.GEMINI_API_KEY = 'test-key';
  gemini.generateContent.mockReset();
});
afterEach(() => {
  if (savedKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = savedKey;
});

const modelSays = (obj: unknown) => gemini.generateContent.mockResolvedValue({ text: JSON.stringify(obj) });

describe('hasRedFlag (fixed word list, not AI)', () => {
  it.each([
    'I have chest pain since morning',
    'My father is UNCONSCIOUS',
    'بچے کو سانس لینے میں مشکل ہے',
    'سِینے میں دَرد ہے', // with diacritics
    'ammi behosh ho gayi',
    'she took poison',
    'I want to kill myself',
  ])('flags: %s', (text) => {
    expect(hasRedFlag(text)).toBe(true);
  });

  it.each(['mild cough for two days', 'skin rash on arm', 'بخار اور نزلہ', '', '   '])('does not flag: "%s"', (text) => {
    expect(hasRedFlag(text)).toBe(false);
  });

  it('ignores non-strings', () => {
    expect(hasRedFlag(undefined)).toBe(false);
    expect(hasRedFlag(42)).toBe(false);
  });
});

describe('runHoneycombTriageWithGemini: no urgency, no home-care verdict', () => {
  it('drops an urgency label or home eligibility even if the model returns them', async () => {
    modelSays({
      user_message: 'Thanks for telling me.',
      urgency_level: 'Routine / Home Shifa',
      shafi_home_eligible: true,
      follow_up_questions: ['How long?', 'How bad?'],
      recommended_specialty: 'ENT',
      holistic_guidance: 'Rest and stay hydrated.',
      medical_disclaimer: 'Not medical advice.',
    });
    const r = await runHoneycombTriageWithGemini({ node_id: 1, node_label: 'X', symptoms: 'ear ache', language: 'en' });
    expect(r.triage_data).not.toHaveProperty('urgency_level');
    expect(r.triage_data).not.toHaveProperty('shafi_home_eligible');
    expect(JSON.stringify(r)).not.toMatch(/Routine|Home Shifa|Emergency \(Immediate ER\)|Urgent \(Within 24h\)/);
    expect(r.triage_data.recommended_specialty).toBe('ENT');
    expect(r.triage_data.follow_up_questions).toEqual(['How long?', 'How bad?']);
  });

  it('leaves the specialty empty when the model gives none (no "General Medicine" default)', async () => {
    modelSays({ user_message: '', follow_up_questions: [], holistic_guidance: '', medical_disclaimer: '' });
    const r = await runHoneycombTriageWithGemini({ node_id: 1, node_label: 'X', symptoms: 'tired', language: 'en' });
    expect(r.triage_data.recommended_specialty).toBe('');
    expect(r.triage_data.medical_disclaimer).toMatch(/1122/);
  });

  it('never asks the model to classify urgency', async () => {
    modelSays({ user_message: '', follow_up_questions: [], recommended_specialty: '', holistic_guidance: '', medical_disclaimer: '' });
    await runHoneycombTriageWithGemini({ node_id: 1, node_label: 'X', symptoms: 'tired', language: 'en' });
    const config = gemini.generateContent.mock.calls[0][0].config;
    expect(config.systemInstruction).not.toMatch(/Classify urgency/i);
    expect(config.systemInstruction).toMatch(/do NOT say how urgent/i);
    expect(Object.keys(config.responseSchema.properties)).not.toContain('urgency_level');
    expect(Object.keys(config.responseSchema.properties)).not.toContain('shafi_home_eligible');
  });
});

describe('POST /api/triage', () => {
  function app() {
    const a = express();
    a.use(express.json());
    const noop: RequestHandler = (_q, _s, n) => n();
    mountHoneycomb(a, { apiLimiter: noop } as unknown as ServerContext);
    return a;
  }
  async function post(body: unknown) {
    const server = app().listen(0);
    try {
      const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return { status: res.status, body: await res.json() };
    } finally {
      server.close();
    }
  }
  const okModel = () =>
    modelSays({ user_message: 'ok', follow_up_questions: ['q1'], recommended_specialty: 'Cardiology', holistic_guidance: '', medical_disclaimer: 'Not advice.' });

  it('adds the 1122 notice when the patient writes a red-flag phrase', async () => {
    okModel();
    const { status, body } = await post({ node_id: 1, symptoms: 'chest pain and sweating', language: 'en' });
    expect(status).toBe(200);
    expect(body.red_flag).toBe(true);
    expect(body.emergency_notice).toBe(EMERGENCY_NOTICE.en);
    expect(body.triage_data).not.toHaveProperty('urgency_level');
  });

  it('gives the Urdu notice in Urdu mode', async () => {
    okModel();
    const { body } = await post({ node_id: 1, symptoms: 'بچہ بے ہوش ہے', language: 'ur' });
    expect(body.emergency_notice).toBe(EMERGENCY_NOTICE.ur);
  });

  it('still shows the 1122 notice when Gemini fails on a red flag', async () => {
    gemini.generateContent.mockRejectedValue(Object.assign(new Error('down'), { status: 503 }));
    const { status, body } = await post({ node_id: 1, symptoms: 'he is not breathing', language: 'en' });
    expect(status).toBe(200);
    expect(body.red_flag).toBe(true);
    expect(body.emergency_notice).toMatch(/1122/);
  });

  it('no red flag: no notice, and a Gemini failure is reported as an error', async () => {
    okModel();
    const ok = await post({ node_id: 1, symptoms: 'itchy skin for a week', language: 'en' });
    expect(ok.body.red_flag).toBe(false);
    expect(ok.body.emergency_notice).toBeNull();

    gemini.generateContent.mockRejectedValue(Object.assign(new Error('down'), { status: 503 }));
    const failed = await post({ node_id: 1, symptoms: 'itchy skin for a week', language: 'en' });
    expect(failed.status).toBeGreaterThanOrEqual(500);
  });
});

describe('source guard', () => {
  it('server and hub UI no longer carry an AI urgency label or home-care verdict', () => {
    for (const f of ['server/geminiService.ts', 'server/honeycomb/mountHoneycomb.ts', 'src/honeycomb/HoneycombHub.tsx']) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      expect(src, f).not.toMatch(/urgency_level|shafi_home_eligible|Classify urgency/);
    }
  });
});
