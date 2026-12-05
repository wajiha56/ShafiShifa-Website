// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import zonesData from '../data/zones.json';
import {
  buildPublicProviderFields,
  realText,
  resolveZone,
  toPublicProviderResponse,
} from '../../server/directory/publicProviderFields';

describe('public provider fields: nothing invented (PROMPT 0 rule 5)', () => {
  it('returns null for every field the provider never gave', () => {
    const f = buildPublicProviderFields({});
    expect(Object.values(f).every((v) => v === null)).toBe(true);
  });

  it('never falls back to a default zone or Gujranwala centre coordinates', () => {
    expect(resolveZone(undefined)).toBeNull();
    expect(resolveZone('Nowhere Town')).toBeNull();
    const f = buildPublicProviderFields({ district: 'Nowhere Town' });
    expect(f.zoneId).toBe('Nowhere Town'); // kept so an admin can see and fix it
    expect(f.lat).toBeNull();
    expect(f.lng).toBeNull();
  });

  it('takes coordinates from zones.json when the zone is known', () => {
    const z = zonesData[0];
    const f = buildPublicProviderFields({ zoneId: z.id });
    expect(f).toMatchObject({ zoneId: z.id, lat: z.lat, lng: z.lng });
    expect(buildPublicProviderFields({ district: z.nameEn }).zoneId).toBe(z.id);
  });

  it('lets the values the provider just sent win over the stored record', () => {
    const f = buildPublicProviderFields(
      { feeRange: 'Rs. 800', languages: ['Urdu'], homeVisitAvailable: false },
      { feeRange: 'Rs. 1,200', languages: ['Urdu', 'Punjabi'], homeVisitAvailable: true }
    );
    expect(f).toMatchObject({ feeRange: 'Rs. 1,200', languages: ['Urdu', 'Punjabi'], homeVisitAvailable: true });
  });

  it('falls back across licence field names, but never to a placeholder', () => {
    expect(buildPublicProviderFields({ pmdcNumber: ' 12345-P ' }).licenseNumber).toBe('12345-P');
    expect(buildPublicProviderFields({ licenseNumber: 'N/A', pmdcNumber: '777-P' }).licenseNumber).toBe('777-P');
    expect(buildPublicProviderFields({ licenseNumber: 'PMDC-VERIFIED' }).licenseNumber).toBeNull();
  });

  it('reads old stored filler values back as "not provided"', () => {
    const legacy = {
      id: 'pub_1',
      fullName: 'Dr. Real Name',
      role: 'doctor',
      status: 'ONLINE',
      licenseNumber: 'PMDC-VERIFIED',
      feeRange: 'PKR 1000 - 2000',
      weeklySchedule: 'Mon - Sat: 9 AM - 2 PM',
      whatsappPhone: '',
      languages: [],
      verifiedAt: '2026-12-01T10:00:00.000Z',
    };
    const r = toPublicProviderResponse(legacy);
    expect(r).toMatchObject({
      id: 'pub_1',
      fullName: 'Dr. Real Name',
      status: 'ONLINE',
      licenseNumber: null,
      feeRange: null,
      weeklySchedule: null,
      whatsappPhone: null,
      languages: null,
      homeVisitAvailable: null,
      isDemo: false,
    });
  });

  it('treats anything but "ONLINE" as offline and only true as demo', () => {
    expect(toPublicProviderResponse({ id: 'x', status: 'online' }).status).toBe('OFFLINE');
    expect(toPublicProviderResponse({ id: 'x', isDemo: 'yes' }).isDemo).toBe(false);
  });

  it('realText trims and drops empty strings and non-strings', () => {
    expect(realText('  a ')).toBe('a');
    expect(realText('   ')).toBeNull();
    expect(realText(42)).toBeNull();
  });
});

describe('guard: no server file writes the old filler values', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const FILLERS = ["'PMDC-VERIFIED'", "'PKR 1000 - 2000'", "'Mon - Sat: 9 AM - 2 PM'", '32.1877', '74.1945', "'N/A'"];
  const allowed = new Set(['server/directory/publicProviderFields.ts']);

  function walk(dir: string): string[] {
    const out: string[] = [];
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...walk(p));
      else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
    }
    return out;
  }

  it('keeps the placeholder list in one place only', () => {
    const offenders: string[] = [];
    for (const file of walk(path.join(ROOT, 'server'))) {
      const rel = path.relative(ROOT, file).split(path.sep).join('/');
      if (allowed.has(rel)) continue;
      const src = fs.readFileSync(file, 'utf8');
      for (const f of FILLERS) if (src.includes(f)) offenders.push(`${rel}: ${f}`);
    }
    expect(offenders).toEqual([]);
  });
});
