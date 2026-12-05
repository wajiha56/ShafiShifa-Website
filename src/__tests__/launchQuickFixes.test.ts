// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { matchAliases, resolveClinicalAliases } from '../data/searchAliases';
import { takeGeminiBudget, resetGeminiBudgetForTests, geminiDailyLimit } from '../../server/geminiService';
import { generateSitemapXml } from '../../server/scripts/generateSitemap';
import { reportWrongInfoUrl } from '../roster/ReportWrongInfo';

describe('Roman-Urdu search words (GAP-15)', () => {
  const ids = (q: string) => matchAliases(q).flatMap((a) => a.ids);
  it('finds the right department for everyday Gujranwala phrases', () => {
    expect(ids('bachon ka doctor')).toContain('pediatrics');
    expect(ids('daant dard')).toContain('oral-maxillofacial-surgery');
    expect(ids('aurton ki doctor')).toContain('obstetrics-gynecology');
    expect(ids('sugar ka doctor')).toContain('diabetology');
    expect(ids('haddi jor')).toContain('orthopedics');
    expect(ids('pait dard')).toContain('gastroenterology');
  });
  it('treats chest pain in Roman Urdu as possibly urgent', () => {
    expect(resolveClinicalAliases('chhati mein dard').urgentRedFlag).toBe(true);
    expect(resolveClinicalAliases('daant dard').urgentRedFlag).toBe(false);
  });
});

describe('Daily Gemini cap (GAP-17)', () => {
  beforeEach(() => resetGeminiBudgetForTests());
  it('allows calls up to the limit, then refuses until the next Pakistan day', () => {
    const t = new Date('2026-12-05T10:00:00Z');
    expect(takeGeminiBudget(t, 2)).toBe(true);
    expect(takeGeminiBudget(t, 2)).toBe(true);
    expect(takeGeminiBudget(t, 2)).toBe(false);
    // 19:00 UTC is already 00:00 the next day in Pakistan
    expect(takeGeminiBudget(new Date('2026-12-05T19:00:00Z'), 2)).toBe(true);
  });
  it('reads the limit from the environment, with a safe default', () => {
    expect(geminiDailyLimit({ GEMINI_DAILY_CALL_LIMIT: '200' } as NodeJS.ProcessEnv)).toBe(200);
    expect(geminiDailyLimit({ GEMINI_DAILY_CALL_LIMIT: 'abc' } as NodeJS.ProcessEnv)).toBe(1500);
    expect(geminiDailyLimit({} as NodeJS.ProcessEnv)).toBe(1500);
  });
});

describe('Sitemap (GAP-10)', () => {
  it('lists the live roster, departments, doctor and Honeycomb pages', async () => {
    const xml = await generateSitemapXml('https://shafishifa.com');
    for (const p of ['/live-gujranwala<', '/live-gujranwala/departments<', '/for-doctors<', '/honeycomb<', '/live-gujranwala?specialty=cardiology<']) {
      expect(xml).toContain(`https://shafishifa.com${p}`);
    }
  });
});

describe('Manifest shortcuts (GAP-12)', () => {
  it('has no tel: shortcut, which Trusted Web Activity validation rejects', () => {
    const manifest = JSON.parse(fs.readFileSync(path.resolve('public/manifest.json'), 'utf8'));
    for (const s of manifest.shortcuts ?? []) expect(String(s.url).startsWith('/')).toBe(true);
  });
});

describe('Report wrong info (GAP-06)', () => {
  it('opens WhatsApp to Shafi Shifa with the doctor, shift and reason filled in', () => {
    const url = reportWrongInfoUrl({ supportNumber: '923001234567', doctorName: 'Dr A', facilityName: 'Clinic B', shiftId: 'shift_x', reasonEn: 'Wrong fee' });
    expect(url.startsWith('https://wa.me/923001234567?text=')).toBe(true);
    const text = decodeURIComponent(url.split('text=')[1]);
    expect(text).toContain('Dr A');
    expect(text).toContain('shift_x');
    expect(text).toContain('Wrong fee');
  });
});
