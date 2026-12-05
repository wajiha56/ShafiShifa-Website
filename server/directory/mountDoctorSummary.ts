import type { Express } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readRosterEnv } from '../roster/rosterWebhook.ts';
import { createDoctorSummaryRouter, type DoctorSummaryLoaders } from './doctorSummary.ts';

type Row = Record<string, unknown>;

/** Supabase + Firestore readers for the summary route. Exported so tests can pass fakes. */
export function createDoctorSummaryLoaders(params: {
  supabaseAdmin: SupabaseClient;
  findFirestoreProfile: (firestoreDoctorId: string) => Promise<Row | null>;
}): DoctorSummaryLoaders {
  const db = params.supabaseAdmin;
  return {
    async findRosterDoctor(id) {
      const byRosterId = await db.from('roster_doctors').select('*').eq('doctor_id', id).eq('is_active', true).limit(1);
      if (byRosterId.error) throw new Error(byRosterId.error.message);
      if (byRosterId.data?.[0]) return byRosterId.data[0] as Row;
      // Before migration 20261205 runs, this column does not exist: answer "not found", not 500.
      const byFirestoreId = await db
        .from('roster_doctors')
        .select('*')
        .eq('firestore_doctor_id', id)
        .eq('is_active', true)
        .limit(1);
      if (byFirestoreId.error) return null;
      return (byFirestoreId.data?.[0] as Row | undefined) ?? null;
    },
    async loadSchedule(doctorId) {
      const shifts = await db.from('roster_shifts').select('*').eq('doctor_id', doctorId).eq('is_active', true);
      if (shifts.error) throw new Error(shifts.error.message);
      const ids = [...new Set((shifts.data ?? []).map((s: Row) => String(s.facility_id ?? '')).filter(Boolean))];
      if (ids.length === 0) return { shifts: (shifts.data ?? []) as Row[], facilities: [] };
      const facilities = await db.from('roster_facilities').select('*').in('facility_id', ids);
      if (facilities.error) throw new Error(facilities.error.message);
      return { shifts: (shifts.data ?? []) as Row[], facilities: (facilities.data ?? []) as Row[] };
    },
    findFirestoreProfile: params.findFirestoreProfile,
  };
}

/** Reads the public mirror only (doctors_public), never the private doctors/{id} record. */
async function findDoctorsPublicByProviderId(firestoreDoctorId: string): Promise<Row | null> {
  const { firestoreDb } = await import('../firestoreAdmin.ts');
  const snap = await firestoreDb
    .collection('doctors_public')
    .where('originalProviderId', '==', firestoreDoctorId)
    .limit(1)
    .get();
  return snap.empty ? null : (snap.docs[0].data() as Row);
}

/**
 * Mount BEFORE mountDemoApiV1: that module answers 404 for every /api/v1 path while demo routes
 * are off, and Express uses the first route that matches.
 */
export function mountDoctorSummary(app: Express) {
  const env = readRosterEnv();
  if (!env.supabaseUrl || !env.serviceRoleKey) {
    console.warn('[Shafi Shifa] /api/v1/doctors/:id/summary answers 503 until SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.');
    app.use(createDoctorSummaryRouter(null));
    return;
  }
  const supabaseAdmin = createClient(env.supabaseUrl, env.serviceRoleKey, { auth: { persistSession: false } });
  app.use(
    createDoctorSummaryRouter(
      createDoctorSummaryLoaders({ supabaseAdmin, findFirestoreProfile: findDoctorsPublicByProviderId })
    )
  );
}
