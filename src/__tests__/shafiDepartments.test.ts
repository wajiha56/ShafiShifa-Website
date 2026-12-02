// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_DEPARTMENTS } from '../data/departments';
import { EXTENDED_CLINICIANS, EXTENDED_DEPARTMENT_KEYS, departmentKeyFor, departmentLabel } from '../data/departmentsExtended';
import { EMERGENCY_DEPARTMENT, SHAFI_40_DEPARTMENTS, departmentBySlug } from '../data/shafiDepartments';
import { PLAIN_LABELS } from '../roster/specialtyLabels';
import { specialtyIconKey } from '../roster/specialtyIcons';

/** Slugs of the previous department list. Issued Honeybee certificates may still carry them. */
const OLD_SLUGS = [
  'pediatrics-child-health', 'neonatology-nicu-intensive-care', 'internal-medicine-adult-care', 'diabetology-metabolic-health',
  'clinical-cardiology-hypertension', 'interventional-cardiology-angiography', 'pulmonology-respiratory-medicine',
  'gastroenterology-hepatology', 'nephrology-renal-dialysis', 'neurology-stroke-management', 'clinical-dermatology-skin-diseases',
  'aesthetic-dermatology-cosmetology', 'medical-oncology-cancer-therapy', 'rheumatology-joint-autoimmune-care',
  'endocrinology-thyroid-medicine', 'infectious-diseases-viral-fevers', 'psychiatry-behavioral-health',
  'physical-medicine-neuro-rehabilitation', 'critical-care-emergency-icu', 'geriatric-palliative-care',
  'obstetrics-high-risk-pregnancy', 'gynaecology-pelvic-surgery', 'normal-delivery-natural-birth', 'maternal-fetal-medicine',
  'infertility-reproductive-surgery', 'general-laparoscopic-surgery', 'orthopedic-surgery-joint-replacement',
  'trauma-complex-fracture-surgery', 'spine-disc-surgery', 'urology-kidney-stone-laser-surgery',
  'pediatric-surgery-neonatal-operations', 'neurosurgery-brain-operations', 'ent-head-neck-surgery',
  'ophthalmology-cataract-surgery', 'laser-eye-surgery-refractive-lasik', 'plastic-aesthetic-reconstructive-surgery',
  'cutaneous-laser-hair-restoration', 'vascular-endovascular-surgery', 'dental-maxillofacial-implant-surgery',
  'pediatric-orthopedics-clubfoot',
];

describe('one department list', () => {
  it('has the 40 chart departments, 20 medical then 20 surgical, with unique slugs', () => {
    expect(SHAFI_40_DEPARTMENTS).toHaveLength(40);
    expect(SHAFI_40_DEPARTMENTS.slice(0, 20).every((d) => d.category === 'medicine')).toBe(true);
    expect(SHAFI_40_DEPARTMENTS.slice(20).every((d) => d.category === 'surgery')).toBe(true);
    const slugs = [EMERGENCY_DEPARTMENT, ...SHAFI_40_DEPARTMENTS].flatMap((d) => [d.slug, ...d.legacySlugs]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('uses everyday names first, keeps the medical name, and has a symbol for each', () => {
    for (const d of SHAFI_40_DEPARTMENTS) {
      expect(d.nameEn).toBe(PLAIN_LABELS[d.key].en);
      expect(d.nameUr).toBe(PLAIN_LABELS[d.key].ur);
      expect(d.medicalNameEn).not.toBe('');
      expect(d.scope.length).toBeGreaterThan(20);
      const icon = specialtyIconKey(d.key);
      expect(icon && fs.existsSync(path.join(process.cwd(), 'public/specialty-icons', `${icon}.webp`))).toBe(true);
    }
    expect(departmentBySlug('clinical-cardiology-hypertension')?.nameEn).toBe('Heart');
  });

  it('still finds a department for every old slug, so issued Honeybee certificates keep matching', () => {
    for (const slug of OLD_SLUGS) expect(departmentBySlug(slug), slug).toBeDefined();
    const template = JSON.parse(fs.readFileSync('tools/honeybee-lock/templates/certificate.template.json', 'utf8'));
    expect(departmentBySlug(template.departmentSlug)?.key).toBe('general_medicine');
  });

  it('marks the mandatory 24/7 departments', () => {
    expect(EMERGENCY_DEPARTMENT.is24x7).toBe(true);
    expect(SHAFI_40_DEPARTMENTS.filter((d) => d.is24x7).map((d) => d.key)).toEqual([
      'general_medicine', 'cardiology', 'pediatrics', 'general_surgery', 'orthopedics', 'gynecology', 'anesthesiology',
    ]);
  });

  it('feeds the site list (ALL_DEPARTMENTS) from the same 40', () => {
    expect(ALL_DEPARTMENTS.map((d) => d.key)).toEqual(SHAFI_40_DEPARTMENTS.map((d) => d.key));
    expect(ALL_DEPARTMENTS.find((d) => d.key === 'gynecology')!.doctors.filter((x) => x.gender === 'female').length).toBeGreaterThanOrEqual(4);
  });

  it('maps every clinician registry department onto the one list', () => {
    for (const c of EXTENDED_CLINICIANS) expect(PLAIN_LABELS[departmentKeyFor(c.departmentId)], c.departmentId).toBeDefined();
    expect(EXTENDED_DEPARTMENT_KEYS[0]).toBe('emergency_night');
    expect(departmentLabel('obstetrics-gynecology', 'ur')).toBe('زچہ و بچہ (لیڈی ڈاکٹر)');
  });
});
