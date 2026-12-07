/**
 * THE one department list for the whole site (شافی شفا): the 40 departments of the
 * Shafi Shifa department chart, plus Emergency.
 *
 * - Names: the everyday words a patient in Gujranwala uses come first, and the medical
 *   name is kept for doctors and search (see src/roster/specialtyLabels.ts).
 * - Symbols: public/specialty-icons/<key>.webp (src/roster/specialtyIcons.tsx).
 * - `key` is the roster specialty key used by the live roster, the TV channel and WhatsApp.
 * - `slug` stays stable for links and Honeybee certificates. `legacySlugs` are the slugs of
 *   the older department list that now belong to this department, so certificates that were
 *   already issued keep matching.
 */
import {
  MANDATORY_24X7_DEPARTMENTS,
  medicalLabel,
  SHAFI_SHIFA_40_DEPARTMENTS,
  specialtyLabel,
} from '../roster/specialtyLabels';
import { DEPARTMENT_UR } from './shafiDepartmentsUr';

export type DepartmentCategory = 'medicine' | 'surgery';

export interface ShafiDepartment {
  /** 1–40 in chart order; Emergency is 0. */
  number: number;
  key: string;
  slug: string;
  legacySlugs: string[];
  category: DepartmentCategory;
  nameEn: string;
  nameUr: string;
  medicalNameEn: string;
  medicalNameUr: string;
  /** Covered every hour by consultants at different hospitals taking turns. */
  is24x7: boolean;
  /** In plain words: what people come to this department for. */
  scope: string;
  symptoms: string[];
  /** The same in Urdu (Nastaliq), item for item (src/data/shafiDepartmentsUr.ts). */
  scopeUr: string;
  symptomsUr: string[];
}

type Extra = { slug?: string; legacy?: string[]; scope: string; symptoms: string[] };

/** Plain-language scope and common reasons to visit, per department key. */
const EXTRA: Record<string, Extra> = {
  emergency_night: {
    slug: 'emergency',
    legacy: [],
    scope: 'Any sudden, serious problem, day or night. For life-threatening emergencies call 1122.',
    symptoms: ['Chest pain', 'Breathing difficulty', 'Fainting or fits', 'Heavy bleeding'],
  },
  general_medicine: {
    slug: 'internal-medicine-adult-care',
    legacy: [],
    scope: 'First doctor for adults: fever, BP, sugar, weakness, and long-term illness.',
    symptoms: ['Fever', 'High BP', 'Weakness', 'Body aches'],
  },
  cardiology: {
    slug: 'clinical-cardiology-hypertension',
    legacy: ['interventional-cardiology-angiography'],
    scope: 'Heart problems: chest pain, BP, heart attack care, ECG, echo and angiography.',
    symptoms: ['Chest pain', 'Palpitations', 'Breathless on walking', 'High BP'],
  },
  neurology: {
    slug: 'neurology-stroke-management',
    scope: 'Brain and nerve problems without operation: stroke, fits, migraine, numbness.',
    symptoms: ['Sudden weakness on one side', 'Fits', 'Severe headache', 'Numbness'],
  },
  pediatrics: {
    slug: 'pediatrics-child-health',
    legacy: ['neonatology-nicu-intensive-care'],
    scope: 'Children from newborn to teenage: fever, diarrhoea, growth, vaccines, newborn care.',
    symptoms: ['Child fever', 'Diarrhoea', 'Poor feeding', 'Cough in child'],
  },
  geriatrics: {
    slug: 'geriatric-palliative-care',
    scope: 'Care for elderly people: many medicines, memory problems, falls, weakness.',
    symptoms: ['Forgetfulness', 'Frequent falls', 'Too many medicines', 'Weakness in old age'],
  },
  dermatology: {
    slug: 'clinical-dermatology-skin-diseases',
    legacy: ['aesthetic-dermatology-cosmetology'],
    scope: 'Skin, hair and nails: rashes, itching, acne, allergy, hair fall.',
    symptoms: ['Itching', 'Rash', 'Acne', 'Hair fall'],
  },
  psychiatry: {
    slug: 'psychiatry-behavioral-health',
    scope: 'Mental health with respect and privacy: worry, sadness, sleep, addiction.',
    symptoms: ['Sleeplessness', 'Constant worry', 'Low mood', 'Panic attacks'],
  },
  pulmonology: {
    slug: 'pulmonology-respiratory-medicine',
    scope: 'Lungs and breathing: asthma, long cough, TB, smog and allergy chest problems.',
    symptoms: ['Long cough', 'Wheezing', 'Breathlessness', 'Coughing blood'],
  },
  gastroenterology: {
    slug: 'gastroenterology-hepatology',
    scope: 'Stomach, intestines and liver: acidity, ulcers, hepatitis, jaundice, endoscopy.',
    symptoms: ['Acidity', 'Stomach pain', 'Yellow eyes (jaundice)', 'Blood in stool'],
  },
  nephrology: {
    slug: 'nephrology-renal-dialysis',
    scope: 'Kidney diseases without operation: kidney failure, swelling, dialysis.',
    symptoms: ['Swollen feet', 'Less urine', 'High creatinine', 'Dialysis need'],
  },
  oncology: {
    slug: 'medical-oncology-cancer-therapy',
    scope: 'Cancer treatment with medicines: chemotherapy, follow-up and support.',
    symptoms: ['Lump', 'Unexplained weight loss', 'Cancer follow-up', 'Chemotherapy'],
  },
  hematology: {
    scope: 'Blood diseases: anaemia, thalassaemia, bleeding and clotting problems.',
    symptoms: ['Low blood (anaemia)', 'Thalassaemia', 'Easy bruising', 'Low platelets'],
  },
  endocrinology: {
    slug: 'endocrinology-thyroid-medicine',
    legacy: ['diabetology-metabolic-health'],
    scope: 'Sugar (diabetes), thyroid and hormone problems, including PCOS and weight.',
    symptoms: ['High sugar', 'Thyroid swelling', 'Weight gain', 'Irregular periods (hormones)'],
  },
  rheumatology: {
    slug: 'rheumatology-joint-autoimmune-care',
    scope: 'Joint pain and swelling without operation: arthritis, gout, uric acid, lupus.',
    symptoms: ['Morning joint stiffness', 'Swollen joints', 'High uric acid', 'Back stiffness'],
  },
  immunology: {
    scope: 'Weak or over-active immunity: repeated infections and immune disorders.',
    symptoms: ['Repeated infections', 'Slow healing', 'Immune test results'],
  },
  infectious_diseases: {
    slug: 'infectious-diseases-viral-fevers',
    scope: 'Fevers and infections: dengue, typhoid, malaria, hepatitis and resistant infections.',
    symptoms: ['Dengue', 'Typhoid', 'Fever that will not go', 'Low platelets'],
  },
  allergy: {
    scope: 'Allergies: sneezing, skin allergy, food and medicine reactions, smog allergy.',
    symptoms: ['Sneezing', 'Hives', 'Food reaction', 'Seasonal allergy'],
  },
  physiotherapy: {
    slug: 'physical-medicine-neuro-rehabilitation',
    scope: 'Exercise-based recovery: after stroke, fractures, back and neck pain, sports injuries.',
    symptoms: ['Back pain', 'Stiff shoulder', 'After stroke', 'After fracture'],
  },
  palliative_care: {
    scope: 'Comfort and pain relief in serious illness, for the patient and the family.',
    symptoms: ['Severe pain', 'Care at home', 'Advanced illness'],
  },
  radiology: {
    scope: 'Tests that look inside the body: X-ray, ultrasound, CT and MRI.',
    symptoms: ['Ultrasound', 'X-ray', 'CT scan', 'MRI'],
  },
  general_surgery: {
    slug: 'general-laparoscopic-surgery',
    scope: 'Common operations, many by keyhole camera: gallbladder, appendix, hernia.',
    symptoms: ['Gallstones', 'Appendix pain', 'Hernia', 'Lump or abscess'],
  },
  orthopedics: {
    slug: 'orthopedic-surgery-joint-replacement',
    legacy: ['pediatric-orthopedics-clubfoot'],
    scope: 'Bones and joints: fractures, knee and hip pain, joint replacement, children’s bone problems.',
    symptoms: ['Knee pain', 'Fracture', 'Hip pain', 'Clubfoot in a baby'],
  },
  cardiac_surgery: {
    scope: 'Heart and chest operations: bypass, valves and lung surgery.',
    symptoms: ['Bypass advice', 'Valve problem', 'Chest operation'],
  },
  neurosurgery: {
    slug: 'neurosurgery-brain-operations',
    legacy: ['spine-disc-surgery'],
    scope: 'Brain and spine operations: head injury, tumours, slipped disc.',
    symptoms: ['Head injury', 'Slipped disc', 'Sciatica', 'Brain tumour'],
  },
  pediatric_surgery: {
    slug: 'pediatric-surgery-neonatal-operations',
    scope: 'Operations for babies and children: hernia, birth defects, injuries.',
    symptoms: ['Child hernia', 'Undescended testis', 'Birth defect'],
  },
  plastic_surgery: {
    slug: 'plastic-aesthetic-reconstructive-surgery',
    legacy: ['cutaneous-laser-hair-restoration'],
    scope: 'Burns, scars, cleft lip, injuries to face and hands, and hair restoration.',
    symptoms: ['Burn scar', 'Cleft lip', 'Hair loss', 'Wound repair'],
  },
  vascular_surgery: {
    slug: 'vascular-endovascular-surgery',
    scope: 'Veins and arteries: varicose veins, dialysis fistula, poor blood flow in legs.',
    symptoms: ['Varicose veins', 'Dialysis fistula', 'Cold or black toes'],
  },
  surgical_oncology: {
    scope: 'Operations to remove cancer, including breast and thyroid lumps.',
    symptoms: ['Breast lump', 'Cancer operation advice', 'Thyroid lump'],
  },
  urology: {
    slug: 'urology-kidney-stone-laser-surgery',
    scope: 'Kidney stones, prostate and urine problems, including laser stone treatment.',
    symptoms: ['Stone pain', 'Burning urine', 'Blood in urine', 'Prostate problem'],
  },
  trauma_surgery: {
    slug: 'trauma-complex-fracture-surgery',
    scope: 'Accidents and injuries: road accidents, deep wounds, broken bones.',
    symptoms: ['Road accident', 'Deep cut', 'Broken bone', 'Fall injury'],
  },
  gynecology: {
    slug: 'obstetrics-high-risk-pregnancy',
    legacy: [
      'gynaecology-pelvic-surgery',
      'normal-delivery-natural-birth',
      'maternal-fetal-medicine',
      'infertility-reproductive-surgery',
    ],
    scope: 'Women’s health and pregnancy with a lady doctor: check-ups, delivery, periods, fertility.',
    symptoms: ['Pregnancy check-up', 'Labour pains', 'Irregular periods', 'Trying to conceive'],
  },
  ophthalmology: {
    slug: 'ophthalmology-cataract-surgery',
    legacy: ['laser-eye-surgery-refractive-lasik'],
    scope: 'Eyes: weak sight, cataract (motia), glaucoma, diabetic eyes, laser.',
    symptoms: ['Blurry vision', 'Cataract', 'Red eye', 'Glasses removal'],
  },
  ent: {
    slug: 'ent-head-neck-surgery',
    scope: 'Ear, nose and throat: tonsils, sinus, ear pain, hearing problems.',
    symptoms: ['Ear pain', 'Blocked nose', 'Tonsils', 'Hearing loss'],
  },
  oral_maxillofacial: {
    slug: 'dental-maxillofacial-implant-surgery',
    scope: 'Teeth, mouth and jaw: wisdom teeth, jaw fractures, implants.',
    symptoms: ['Wisdom tooth pain', 'Jaw injury', 'Dental implant'],
  },
  anesthesiology: {
    legacy: ['critical-care-emergency-icu'],
    scope: 'Safe anaesthesia for operations, pain control, and ICU care for very sick patients.',
    symptoms: ['Before an operation', 'ICU care', 'Severe pain'],
  },
  bariatric_surgery: {
    scope: 'Operations to lose weight when diet and medicine have not worked.',
    symptoms: ['Severe obesity', 'Weight-loss surgery advice'],
  },
  colorectal_surgery: {
    scope: 'Piles, fissure, fistula and bowel operations.',
    symptoms: ['Piles', 'Fissure', 'Fistula', 'Bowel problem'],
  },
  transplant_surgery: {
    scope: 'Kidney and liver transplant advice and follow-up.',
    symptoms: ['Kidney transplant', 'Liver transplant', 'Transplant follow-up'],
  },
  hand_surgery: {
    scope: 'Hand and finger operations: cut tendons and nerves, re-joining fingers.',
    symptoms: ['Cut finger', 'Tendon injury', 'Hand numbness'],
  },
  gynecologic_oncology: {
    scope: 'Cancers of the womb, ovaries and cervix, treated by women’s cancer specialists.',
    symptoms: ['Abnormal bleeding', 'Ovarian lump', 'Pap smear result'],
  },
};

const MEDICAL_KEYS = new Set(SHAFI_SHIFA_40_DEPARTMENTS.slice(0, 20));
const is24 = (k: string) => (MANDATORY_24X7_DEPARTMENTS as readonly string[]).includes(k);

function build(key: string, number: number): ShafiDepartment {
  const extra = EXTRA[key];
  return {
    number,
    key,
    slug: extra.slug ?? key.replace(/_/g, '-'),
    legacySlugs: extra.legacy ?? [],
    category: key === 'emergency_night' || MEDICAL_KEYS.has(key as never) ? 'medicine' : 'surgery',
    nameEn: specialtyLabel(key, 'en'),
    nameUr: specialtyLabel(key, 'ur'),
    medicalNameEn: medicalLabel(key, 'en'),
    medicalNameUr: medicalLabel(key, 'ur'),
    is24x7: is24(key),
    scope: extra.scope,
    symptoms: extra.symptoms,
    scopeUr: DEPARTMENT_UR[key].scope,
    symptomsUr: DEPARTMENT_UR[key].symptoms,
  };
}

/** The 40 chart departments, 1–40 (first 20 medical, last 20 surgical). */
export const SHAFI_40_DEPARTMENTS: ShafiDepartment[] = SHAFI_SHIFA_40_DEPARTMENTS.map((k, i) => build(k, i + 1));

/** Emergency, shown first wherever the whole list appears. */
export const EMERGENCY_DEPARTMENT: ShafiDepartment = build('emergency_night', 0);

/** Find a department by its current or any older slug (Honeybee certificates). */
export function departmentBySlug(slug: string): ShafiDepartment | undefined {
  return [EMERGENCY_DEPARTMENT, ...SHAFI_40_DEPARTMENTS].find((d) => d.slug === slug || d.legacySlugs.includes(slug));
}

export function departmentByKey(key: string): ShafiDepartment | undefined {
  return [EMERGENCY_DEPARTMENT, ...SHAFI_40_DEPARTMENTS].find((d) => d.key === key);
}

/**
 * The sample clinician registry (departmentsExtended.ts) uses its own ids. Each maps to
 * one department key, so the whole site filters and names departments the same way.
 */
export const EXTENDED_ID_TO_KEY: Record<string, string> = {
  'anesthesia-pain-care': 'anesthesiology',
  'breast-endocrine-surgery': 'surgical_oncology',
  cardiology: 'cardiology',
  'cardiothoracic-surgery': 'cardiac_surgery',
  'clinical-nutrition': 'endocrinology',
  'colorectal-surgery': 'colorectal_surgery',
  'day-case-surgery': 'general_surgery',
  dermatology: 'dermatology',
  diabetology: 'endocrinology',
  'emergency-medicine': 'emergency_night',
  endocrinology: 'endocrinology',
  ent: 'ent',
  'family-medicine': 'general_medicine',
  gastroenterology: 'gastroenterology',
  'general-surgery': 'general_surgery',
  'geriatric-medicine': 'geriatrics',
  'gi-surgery': 'general_surgery',
  hematology: 'hematology',
  'infectious-diseases': 'infectious_diseases',
  'internal-medicine': 'general_medicine',
  nephrology: 'nephrology',
  neurology: 'neurology',
  neurosurgery: 'neurosurgery',
  'obstetrics-gynecology': 'gynecology',
  'oncology-supportive-care': 'oncology',
  ophthalmology: 'ophthalmology',
  'oral-maxillofacial-surgery': 'oral_maxillofacial',
  orthopedics: 'orthopedics',
  'pediatric-surgery': 'pediatric_surgery',
  pediatrics: 'pediatrics',
  'plastic-surgery': 'plastic_surgery',
  'preventive-medicine': 'general_medicine',
  psychiatry: 'psychiatry',
  pulmonology: 'pulmonology',
  rheumatology: 'rheumatology',
  'spine-surgery': 'neurosurgery',
  'surgical-oncology': 'surgical_oncology',
  'trauma-limb-reconstruction': 'trauma_surgery',
  urology: 'urology',
  'vascular-surgery': 'vascular_surgery',
};
