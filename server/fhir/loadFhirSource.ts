/** Fills the FHIR directory (INT-2) from the live roster and the public lab and pharmacy documents. No phones, no patients. */
import { departmentByKey, EMERGENCY_DEPARTMENT, SHAFI_40_DEPARTMENTS } from '../../src/data/shafiDepartments.ts';
import type { ServerContext } from '../serverContext.ts';
import { realText, toPublicProviderResponse } from '../directory/publicProviderFields.ts';
import type { FhirSource } from './types.ts';

type Doc = Record<string, unknown> & { id: string };

async function publicDocs(collection: string): Promise<Doc[]> {
  const { firestoreDb } = await import('../firestoreAdmin.ts');
  const snap = await firestoreDb.collection(collection).limit(1000).get();
  return snap.docs.map((d) => ({ ...(d.data() as Record<string, unknown>), id: d.id }));
}

export async function loadFhirSource(ctx: Pick<ServerContext, 'rosterServices'>, readDocs = publicDocs): Promise<FhirSource> {
  if (!ctx.rosterServices) throw new Error('roster is not connected');
  const [roster, labs, pharmacies] = await Promise.all([ctx.rosterServices.directory.load(), readDocs('labs_public'), readDocs('pharmacies_public')]);
  const provider = (kind: 'lab' | 'pharmacy') => (record: Doc) => {
    const p = toPublicProviderResponse(record);
    return {
      id: record.id,
      kind,
      name: p.fullName ?? '', // a record without a name is skipped
      address: p.address,
      areaName: p.areaName,
      licenceNumber: p.licenseNumber,
      licenceCheckedAt: p.licenceCheckedAt,
      isDemo: p.isDemo,
    };
  };
  return {
    doctors: roster.doctors.map((d) => ({
      id: d.doctor_id,
      fullName: d.full_name,
      credentials: d.credentials,
      departmentSlug: departmentByKey(d.primary_specialty)?.slug ?? null,
      isFemale: d.is_female_doctor ?? null,
      pmdcNumber: d.pmdc_number ?? null,
      pmdcChecked: d.pmdc_verified === true,
    })),
    facilities: roster.facilities.map((f) => ({ id: f.facility_id, name: f.facility_name, address: realText(f.city), areaName: realText(f.area_or_uc) })),
    shifts: roster.shifts.map((s) => ({
      id: s.shift_id,
      doctorId: s.doctor_id,
      facilityId: s.facility_id,
      daysOfWeek: s.days_of_week,
      start: s.start_time_local,
      end: s.end_time_local,
    })),
    providers: [...labs.map(provider('lab')), ...pharmacies.map(provider('pharmacy'))],
    departments: [EMERGENCY_DEPARTMENT, ...SHAFI_40_DEPARTMENTS].map((d) => ({ slug: d.slug, nameEn: d.nameEn, nameUr: d.nameUr })),
  };
}
