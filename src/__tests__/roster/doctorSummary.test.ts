// @vitest-environment node
import { afterEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import express from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  buildDoctorSummary,
  createDoctorSummaryRouter,
  usableFirestoreProfile,
  type DoctorSummaryLoaders,
} from '../../../server/directory/doctorSummary';
import { createDoctorSummaryLoaders, mountDoctorSummary } from '../../../server/directory/mountDoctorSummary';
import { mountDemoApiV1 } from '../../../server/demo/mountDemoApiV1';
import { validateDoctorInput } from '../../roster/validateAdminPayload';

type Row = Record<string, unknown>;

const doctor: Row = {
  doctor_id: 'doc_gjw_01',
  full_name: 'Dr. Test',
  credentials: ['MBBS', 'FCPS'],
  primary_specialty: 'Pediatrics',
  secondary_specialties: [],
  phone_public: '+92-55-1234567',
  is_active: true,
};
const facility: Row = {
  facility_id: 'fac_1', facility_name: 'Test Clinic', area_or_uc: 'Model Town', city: 'Gujranwala',
  maps_url: 'https://maps.google.com/?q=x', is_active: true,
};
const shift = (over: Row = {}): Row => ({
  shift_id: 'sh_1', doctor_id: 'doc_gjw_01', facility_id: 'fac_1', specialty: 'pediatrics',
  days_of_week: [1, 2, 3], start_time_local: '17:00', end_time_local: '21:00', coverage_mode: 'regular',
  is_active: true, ...over,
});
const approvedProfile: Row = { originalProviderId: 'fs_abc', verifiedAt: '2026-12-01T10:00:00.000Z', licenseNumber: '12345-P', isDemo: false };

async function withServer(app: express.Express, fn: (base: string) => Promise<void>) {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  try { await fn(base); } finally { server.close(); }
}

describe('buildDoctorSummary', () => {
  it('fills nothing in: missing fee, gender, PMDC and profile come back as null', () => {
    const s = buildDoctorSummary({ doctor, shifts: [], facilities: [] });
    expect(s.feePkr).toBeNull();
    expect(s.isFemaleDoctor).toBeNull();
    expect(s.pmdc).toEqual({ number: null, verified: false, source: null });
    expect(s.verifiedProfile).toBeNull();
    expect(s.schedule).toEqual([]);
    expect(s.sources).toEqual({ roster: 'supabase', profile: null });
    expect(s.primarySpecialty).toBe('pediatrics');
  });

  it('prefers the roster admin-checked PMDC number over the Firestore one', () => {
    const s = buildDoctorSummary({
      doctor: { ...doctor, pmdc_number: 'R-111', pmdc_verified: true, firestore_doctor_id: 'fs_abc' },
      shifts: [], facilities: [], firestoreProfile: approvedProfile,
    });
    expect(s.pmdc).toEqual({ number: 'R-111', verified: true, source: 'roster' });
    expect(s.verifiedProfile).toEqual({ firestoreDoctorId: 'fs_abc', verifiedAt: '2026-12-01T10:00:00.000Z' });
  });

  it('uses a real number from the approved profile when the roster has none', () => {
    const s = buildDoctorSummary({ doctor: { ...doctor, firestore_doctor_id: 'fs_abc' }, shifts: [], facilities: [], firestoreProfile: approvedProfile });
    expect(s.pmdc).toEqual({ number: '12345-P', verified: true, source: 'firestore' });
  });

  it('treats the old "PMDC-VERIFIED" placeholder as no number', () => {
    const s = buildDoctorSummary({
      doctor: { ...doctor, firestore_doctor_id: 'fs_abc' }, shifts: [], facilities: [],
      firestoreProfile: { ...approvedProfile, licenseNumber: 'PMDC-VERIFIED' },
    });
    expect(s.pmdc.verified).toBe(false);
    expect(s.pmdc.number).toBeNull();
  });

  it('keeps an unverified roster number but does not call it verified', () => {
    const s = buildDoctorSummary({ doctor: { ...doctor, pmdc_number: 'R-222', pmdc_verified: false }, shifts: [], facilities: [] });
    expect(s.pmdc).toEqual({ number: 'R-222', verified: false, source: 'roster' });
  });

  it('ignores demo profiles and profiles never approved', () => {
    expect(usableFirestoreProfile({ ...approvedProfile, isDemo: true })).toBeNull();
    expect(usableFirestoreProfile({ ...approvedProfile, verifiedAt: null })).toBeNull();
    expect(usableFirestoreProfile({ ...approvedProfile, verifiedAt: { toDate: () => new Date('2026-12-02T00:00:00Z') } })).not.toBeNull();
  });

  it('lists only active shifts for this doctor, sorted by start time, and hides inactive clinics', () => {
    const s = buildDoctorSummary({
      doctor,
      shifts: [
        shift({ shift_id: 'sh_b', start_time_local: '19:00' }),
        shift({ shift_id: 'sh_a', start_time_local: '09:00', facility_id: 'fac_closed' }),
        shift({ shift_id: 'sh_off', is_active: false }),
        shift({ shift_id: 'sh_other', doctor_id: 'someone_else' }),
      ],
      facilities: [facility, { ...facility, facility_id: 'fac_closed', is_active: false }],
    });
    expect(s.schedule.map((x) => x.shiftId)).toEqual(['sh_a', 'sh_b']);
    expect(s.schedule[0].facility).toBeNull();
    expect(s.schedule[1].facility).toMatchObject({ facilityId: 'fac_1', name: 'Test Clinic', areaOrUc: 'Model Town' });
  });

  it('does not show a verified profile when the roster doctor has no Firestore link', () => {
    const s = buildDoctorSummary({ doctor, shifts: [], facilities: [], firestoreProfile: approvedProfile });
    expect(s.verifiedProfile).toBeNull();
  });
});

describe('GET /api/v1/doctors/:id/summary', () => {
  const loaders = (over: Partial<DoctorSummaryLoaders> = {}): DoctorSummaryLoaders => ({
    findRosterDoctor: async (id) => (id === 'doc_gjw_01' || id === 'fs_abc' ? { ...doctor, firestore_doctor_id: 'fs_abc' } : null),
    loadSchedule: async () => ({ shifts: [shift()], facilities: [facility] }),
    findFirestoreProfile: async () => approvedProfile,
    ...over,
  });
  const appWith = (l: DoctorSummaryLoaders | null) => {
    const app = express();
    app.use(createDoctorSummaryRouter(l));
    return app;
  };

  it('returns the joined summary', async () => {
    await withServer(appWith(loaders()), async (base) => {
      const res = await fetch(`${base}/api/v1/doctors/doc_gjw_01/summary`);
      expect(res.status).toBe(200);
      expect(res.headers.get('cache-control')).toBe('public, max-age=60');
      const body = await res.json();
      expect(body.success).toBe(true);
      expect(body.doctor.doctorId).toBe('doc_gjw_01');
      expect(body.doctor.schedule).toHaveLength(1);
      expect(body.doctor.sources.profile).toBe('firestore');
    });
  });

  it('finds the doctor by Firestore id too', async () => {
    await withServer(appWith(loaders()), async (base) => {
      const res = await fetch(`${base}/api/v1/doctors/fs_abc/summary`);
      expect(res.status).toBe(200);
      expect((await res.json()).doctor.doctorId).toBe('doc_gjw_01');
    });
  });

  it('answers 400 for a bad id, 404 when not on the roster, 503 when the roster is off', async () => {
    await withServer(appWith(loaders()), async (base) => {
      expect((await fetch(`${base}/api/v1/doctors/bad%20id/summary`)).status).toBe(400);
      expect((await fetch(`${base}/api/v1/doctors/nobody/summary`)).status).toBe(404);
    });
    await withServer(appWith(null), async (base) => {
      expect((await fetch(`${base}/api/v1/doctors/doc_gjw_01/summary`)).status).toBe(503);
    });
  });

  it('still returns roster facts when Firestore fails', async () => {
    const l = loaders({ findFirestoreProfile: async () => { throw new Error('firestore down'); } });
    await withServer(appWith(l), async (base) => {
      const res = await fetch(`${base}/api/v1/doctors/doc_gjw_01/summary`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.doctor.verifiedProfile).toBeNull();
      expect(body.doctor.sources.profile).toBeNull();
    });
  });

  it('answers 500 without details when the roster read fails', async () => {
    const l = loaders({ loadSchedule: async () => { throw new Error('db down'); } });
    await withServer(appWith(l), async (base) => {
      const res = await fetch(`${base}/api/v1/doctors/doc_gjw_01/summary`);
      expect(res.status).toBe(500);
      expect(JSON.stringify(await res.json())).not.toContain('db down');
    });
  });
});

describe('createDoctorSummaryLoaders (Supabase)', () => {
  /** Minimal awaitable query builder that filters rows by eq()/in() and can fail on one column. */
  function fakeSupabase(tables: Record<string, Row[]>, opts: { missingColumn?: string } = {}) {
    return {
      from(table: string) {
        let rows = [...(tables[table] ?? [])];
        let error: { message: string } | null = null;
        const b = {
          select() { return b; },
          eq(col: string, val: unknown) {
            if (col === opts.missingColumn) error = { message: `column ${col} does not exist` };
            rows = rows.filter((r) => r[col] === val);
            return b;
          },
          in(col: string, vals: unknown[]) { rows = rows.filter((r) => vals.includes(r[col])); return b; },
          limit(n: number) { rows = rows.slice(0, n); return b; },
          then(resolve: (v: unknown) => void) { resolve(error ? { data: null, error } : { data: rows, error: null }); },
        };
        return b;
      },
    } as unknown as SupabaseClient;
  }
  const tables = {
    roster_doctors: [{ ...doctor, firestore_doctor_id: 'fs_abc' }],
    roster_shifts: [shift(), shift({ shift_id: 'sh_x', doctor_id: 'other' })],
    roster_facilities: [facility, { ...facility, facility_id: 'fac_unused' }],
  };

  it('finds by roster id, then by Firestore id, and loads only this doctor\'s clinics', async () => {
    const l = createDoctorSummaryLoaders({ supabaseAdmin: fakeSupabase(tables), findFirestoreProfile: async () => null });
    expect((await l.findRosterDoctor('doc_gjw_01'))?.doctor_id).toBe('doc_gjw_01');
    expect((await l.findRosterDoctor('fs_abc'))?.doctor_id).toBe('doc_gjw_01');
    expect(await l.findRosterDoctor('nobody')).toBeNull();
    const sched = await l.loadSchedule('doc_gjw_01');
    expect(sched.shifts.map((s) => s.shift_id)).toEqual(['sh_1']);
    expect(sched.facilities.map((f) => f.facility_id)).toEqual(['fac_1']);
  });

  it('answers "not found" instead of failing before the 20261205 migration runs', async () => {
    const l = createDoctorSummaryLoaders({
      supabaseAdmin: fakeSupabase(tables, { missingColumn: 'firestore_doctor_id' }),
      findFirestoreProfile: async () => null,
    });
    expect(await l.findRosterDoctor('fs_abc')).toBeNull();
  });
});

describe('route order with the demo /api/v1 block', () => {
  const saved = { ...process.env };
  afterEach(() => { process.env = { ...saved }; });

  it('is reached even while demo routes are off (503 from the summary, not the demo 404)', async () => {
    for (const k of ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'ENABLE_DEMO_ROUTES']) delete process.env[k];
    const app = express();
    mountDoctorSummary(app);
    mountDemoApiV1(app, {} as never);
    await withServer(app, async (base) => {
      const res = await fetch(`${base}/api/v1/doctors/doc_gjw_01/summary`);
      expect(res.status).toBe(503);
      expect((await fetch(`${base}/api/v1/health`)).status).toBe(404);
    });
  });
});

describe('admin validation of firestore_doctor_id', () => {
  const base = { doctor_id: 'doc_gjw_01', full_name: 'Dr. Test', primary_specialty: 'pediatrics', phone_public: '+92-55-1234567' };

  it('accepts a Firestore id, clears on empty, and leaves it out when not sent', () => {
    const ok = validateDoctorInput({ ...base, firestore_doctor_id: 'AbC123xyz_-' });
    expect(ok.ok && (ok.value as Record<string, unknown>).firestore_doctor_id).toBe('AbC123xyz_-');
    const cleared = validateDoctorInput({ ...base, firestore_doctor_id: '' });
    expect(cleared.ok && (cleared.value as Record<string, unknown>).firestore_doctor_id).toBeNull();
    const untouched = validateDoctorInput(base);
    expect(untouched.ok && 'firestore_doctor_id' in untouched.value).toBe(false);
  });

  it('rejects ids with spaces or slashes', () => {
    expect(validateDoctorInput({ ...base, firestore_doctor_id: 'doctors/abc' }).ok).toBe(false);
    expect(validateDoctorInput({ ...base, firestore_doctor_id: 'a b' }).ok).toBe(false);
  });
});
