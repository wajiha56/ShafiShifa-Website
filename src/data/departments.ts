import { SHAFI_40_DEPARTMENTS, type DepartmentCategory } from './shafiDepartments';

export type { DepartmentCategory };

export interface DoctorProfile {
  id: string;
  name: string;
  gender: 'male' | 'female';
  pmdcNumber: string;
  qualifications: string;
  hospital: string;
  zone: string;
  feePkr: number;
  timings: string;
  onCall247: boolean;
  experienceYears: number;
  empathyScore: number;
  precisionScore: number;
  quoteEn: string;
  quoteUr: string;
  isSample: boolean;
}

export interface ClinicalDepartment {
  id: number;
  slug: string;
  category: DepartmentCategory;
  /** Everyday name a patient uses, e.g. "Heart" / "دل کے امراض". */
  nameEn: string;
  nameUr: string;
  scope: string;
  symptoms: string[];
  scopeUr: string;
  symptomsUr: string[];
  doctors: DoctorProfile[];
  /** Roster key: links this department to the live roster, its symbol and WhatsApp commands. */
  key: string;
  /** Medical name, e.g. "Cardiology", for doctors and search. */
  medicalNameEn: string;
  medicalNameUr: string;
  /** Older slugs that now belong here (keeps existing Honeybee certificates matching). */
  legacySlugs: string[];
  /** One of the mandatory departments covered every hour. */
  is24x7: boolean;
}

/**
 * Sample doctors carry no real hospital and no PMDC number, so they can't be read as live listings
 * (owner decision 2026-12-02). Verified Honeybee profiles replace them.
 */
const GUJRANWALA_HOSPITALS = ['Sample listing · Gujranwala'];

const MALE_NAMES = [
  'Dr. Tayyab Arif Butt',
  'Dr. Waqas Ashfaq Mughal',
  'Dr. Salman Haider Cheema',
  'Dr. Kamran Tariq Gondal',
  'Dr. Bilal Ahmed Chattha',
  'Dr. Usman Raza Bajwa',
  'Dr. Hamza Yousaf Randhawa',
  'Dr. Faisal Mehmood Virk',
];

const FEMALE_NAMES = [
  'Dr. Ayesha Siddiqa Cheema',
  'Dr. Fatima Noor Gondal',
  'Dr. Hira Nadeem Butt',
  'Dr. Zainab Tariq Bajwa',
  'Dr. Mariam Khalid Chattha',
  'Dr. Sana Zahid Virk',
  'Dr. Amna Farooq Mughal',
  'Dr. Sadia Iqbal Randhawa',
];

// The department list itself lives in ./shafiDepartments.ts (one list for the whole site).

const WOMEN_LED = new Set(['gynecology', 'gynecologic_oncology']);

function buildDoctorsForDept(deptIndex: number, category: DepartmentCategory, key: string): DoctorProfile[] {
  const doctors: DoctorProfile[] = [];
  for (let slot = 0; slot < 6; slot++) {
    const isFemale = WOMEN_LED.has(key) ? slot < 4 : slot % 2 === 1;
    const namePool = isFemale ? FEMALE_NAMES : MALE_NAMES;
    const baseName = namePool[(deptIndex * 3 + slot) % namePool.length];
    const hospital = GUJRANWALA_HOSPITALS[(deptIndex + slot) % GUJRANWALA_HOSPITALS.length];
    const feePkr = 1200 + ((deptIndex + slot) % 4) * 300;
    doctors.push({
      id: `doc-${category}-${deptIndex + 1}-${slot + 1}`,
      name: baseName,
      gender: isFemale ? 'female' : 'male',
      pmdcNumber: 'PMDC pending',
      qualifications: category === 'surgery' ? 'MBBS, FCPS (Surgery)' : 'MBBS, FCPS (Medicine)',
      hospital,
      zone: ['Civil Lines', 'Satellite Town', 'Model Town', 'Cantt', 'Peoples Colony', 'Citi Housing'][slot % 6],
      feePkr,
      timings: slot % 2 === 0 ? 'Mon–Sat · 5:00 PM – 9:00 PM' : 'Mon–Sat · 10:00 AM – 2:00 PM',
      onCall247: isFemale,
      experienceYears: 8 + ((deptIndex + slot) % 14),
      empathyScore: 94 + ((deptIndex + slot) % 5),
      precisionScore: 95 + ((deptIndex + slot * 2) % 5),
      quoteEn: 'Every citizen in Gujranwala deserves verified, dignified, and timely specialist care.',
      quoteUr: 'گوجرانوالہ کے ہر شہری کو مستند، باوقار اور بروقت طبی سہولت ملنا اس کا بنیادی حق ہے۔',
      isSample: true,
    });
  }
  return doctors;
}

export const ALL_DEPARTMENTS: ClinicalDepartment[] = SHAFI_40_DEPARTMENTS.map((d) => {
  const indexInCategory = d.category === 'medicine' ? d.number - 1 : d.number - 21;
  return {
    id: d.number,
    slug: d.slug,
    category: d.category,
    nameEn: d.nameEn,
    nameUr: d.nameUr,
    scope: d.scope,
    symptoms: d.symptoms,
    scopeUr: d.scopeUr,
    symptomsUr: d.symptomsUr,
    doctors: buildDoctorsForDept(indexInCategory, d.category, d.key),
    key: d.key,
    medicalNameEn: d.medicalNameEn,
    medicalNameUr: d.medicalNameUr,
    legacySlugs: d.legacySlugs,
    is24x7: d.is24x7,
  };
});

export interface PharmacyProduct {
  id: string;
  nameEn: string;
  nameUr: string;
  category: 'hardware' | 'medicine';
  originalPricePkr: number;
  subsidizedPricePkr: number;
  badge: string;
  description: string;
  badgeUr: string;
  descriptionUr: string;
}

export const SHAFIPHARM_CATALOG: PharmacyProduct[] = [
  {
    id: 'hw-accu-chek',
    nameEn: 'Accu-Chek Active Glucometer Kit',
    nameUr: 'اکیو چیک شوگر چیکر کٹ',
    category: 'hardware',
    originalPricePkr: 5400,
    subsidizedPricePkr: 2700,
    badge: '50% ShafiPharm Subsidy',
    badgeUr: 'شافی فارم کی طرف سے 50% رعایت',
    description: 'Includes meter, 10 test strips, lancet device, and Urdu quick-start guide.',
    descriptionUr: 'میٹر، 10 ٹیسٹ اسٹرپس، سوئی والا آلہ اور اردو میں آسان ہدایات شامل ہیں۔',
  },
  {
    id: 'hw-omron-bp',
    nameEn: 'Omron HEM-7120 Automatic BP Monitor',
    nameUr: 'اومرون ڈیجیٹل بلڈ پریشر مانیٹر',
    category: 'hardware',
    originalPricePkr: 8600,
    subsidizedPricePkr: 4300,
    badge: '50% ShafiPharm Subsidy',
    badgeUr: 'شافی فارم کی طرف سے 50% رعایت',
    description: 'Clinically validated hypertension detection with irregular heartbeat alert.',
    descriptionUr: 'طبی طور پر جانچا گیا بلڈ پریشر مانیٹر، دل کی بے ترتیب دھڑکن پر الرٹ کے ساتھ۔',
  },
  {
    id: 'hw-littmann',
    nameEn: 'Littmann Classic III Stethoscope',
    nameUr: 'لٹمین کلاسک III سٹیتھوسکوپ',
    category: 'hardware',
    originalPricePkr: 24000,
    subsidizedPricePkr: 12000,
    badge: '50% Clinician Subsidy',
    badgeUr: 'ڈاکٹروں کے لیے 50% رعایت',
    description: 'Dual-sided tunable diaphragm for adult and pediatric auscultation.',
    descriptionUr: 'دو رخی ڈایافرام، بڑوں اور بچوں دونوں کا معائنہ کرنے کے لیے۔',
  },
  {
    id: 'hw-oximeter',
    nameEn: 'Fingertip Pulse Oximeter (SpO2)',
    nameUr: 'پلس آکسی میٹر (آکسیجن چیکر)',
    category: 'hardware',
    originalPricePkr: 2800,
    subsidizedPricePkr: 1400,
    badge: '50% ShafiPharm Subsidy',
    badgeUr: 'شافی فارم کی طرف سے 50% رعایت',
    description: 'Instant blood oxygen saturation & pulse telemetry for respiratory triage.',
    descriptionUr: 'خون میں آکسیجن اور نبض فوراً دکھاتا ہے، سانس کے مسائل میں مددگار۔',
  },
  {
    id: 'hw-nebulizer',
    nameEn: 'Compressor Nebulizer System',
    nameUr: 'نیبلائزر مشین (بچوں و بڑوں کے لیے)',
    category: 'hardware',
    originalPricePkr: 6200,
    subsidizedPricePkr: 3100,
    badge: '50% ShafiPharm Subsidy',
    badgeUr: 'شافی فارم کی طرف سے 50% رعایت',
    description: 'Adult & pediatric masks for asthma, smog bronchitis, and pediatric relief.',
    descriptionUr: 'بڑوں اور بچوں کے ماسک کے ساتھ، دمہ اور اسموگ سے سینے کی تکلیف کے لیے۔',
  },
  {
    id: 'med-dengue-kit',
    nameEn: 'Dengue & Hydration Care Pack',
    nameUr: 'ڈینگی اور بخار کیئر کٹ',
    category: 'medicine',
    originalPricePkr: 900,
    subsidizedPricePkr: 450,
    badge: '50% ShafiPharm Subsidy',
    badgeUr: 'شافی فارم کی طرف سے 50% رعایت',
    description: 'Oral rehydration salts, paracetamol tabs, and digital fever thermometer.',
    descriptionUr: 'او آر ایس، پیراسیٹامول گولیاں اور ڈیجیٹل تھرمامیٹر۔',
  },
];

/** @deprecated old misspelt name, kept so older imports keep working. Use SHAFIPHARM_CATALOG. */
export const SHIFA_PHARM_CATALOG = SHAFIPHARM_CATALOG;

export const ALLIED_HEALTH_DISCIPLINES = [
  'Doctor of Physical Therapy (DPT)',
  'Medical Laboratory Technology (MLT)',
  'Radiology & Medical Imaging (RIT)',
  'Clinical Nutrition & Dietetics',
  'Speech & Language Pathology',
  'Optometry & Orthoptics',
  'Renal Dialysis Technology',
  'Operation Theater Technology (OTT)',
  'Cardiology Perfusion & ECG Tech',
  'Emergency & Trauma Paramedics',
  'Dental Hygiene & Prosthetics',
  'Audiology & Hearing Sciences',
  'Respiratory Therapy',
  'Occupational Therapy',
  'Clinical Psychology & Counseling',
  'Anesthesia Technology',
  'Blood Bank & Transfusion Tech',
  'Public Health & Epidemiology',
  'Prosthetics & Orthotics',
  'Hospital Pharmacy Technicians',
  'Biomedical Equipment Engineering',
  'Infection Control & Sterilization',
];
