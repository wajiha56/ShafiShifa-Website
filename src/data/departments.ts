export type DepartmentCategory = 'medicine' | 'surgery';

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
  nameEn: string;
  nameUr: string;
  scope: string;
  symptoms: string[];
  doctors: DoctorProfile[];
}

const GUJRANWALA_HOSPITALS = [
  'DHQ Teaching Hospital, Civil Lines',
  'MedCare International Hospital, Satellite Town',
  'Gondal Medical Complex, GT Road',
  'Citi Housing Hospital & Trauma Center',
  'Al-Razi Healthcare, Model Town',
  'Chattha Surgical Hospital, Peoples Colony',
];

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
  'Dr. Sanaullah Zahid Virk',
  'Dr. Amna Farooq Mughal',
  'Dr. Sadia Iqbal Randhawa',
];

const MEDICINE_DEPARTMENTS: Array<{ nameEn: string; nameUr: string; scope: string; symptoms: string[] }> = [
  { nameEn: 'Pediatrics & Child Health', nameUr: 'امراضِ اطفال و نوزائیدہ بچے', scope: 'Priority #1: Childhood fevers, immunization, growth, and acute pediatric care.', symptoms: ['High fever in child', 'Cough & wheezing', 'Vaccination schedule', 'Dehydration'] },
  { nameEn: 'Neonatology & NICU Intensive Care', nameUr: 'نوزائیدہ بچوں کی انتہائی نگہداشت', scope: 'Premature newborn stabilization, jaundice phototherapy, and NICU support.', symptoms: ['Neonatal jaundice', 'Premature birth care', 'Feeding difficulty'] },
  { nameEn: 'Internal Medicine & Adult Care', nameUr: 'انٹرنل میڈیسن و جنرل فزیشن', scope: 'Comprehensive adult diagnosis, chronic illness control, and fever workups.', symptoms: ['Persistent fever', 'Fatigue', 'Hypertension', 'General checkup'] },
  { nameEn: 'Diabetology & Metabolic Health', nameUr: 'امراضِ ذیابیطس، شوگر و میٹابولزم', scope: 'HbA1c glycemic control, insulin titration, and diabetic foot prevention.', symptoms: ['High blood sugar', 'Excessive thirst', 'Foot numbness'] },
  { nameEn: 'Clinical Cardiology & Hypertension', nameUr: 'امراضِ قلب و بلڈ پریشر', scope: 'ECG evaluation, blood pressure optimization, and heart failure management.', symptoms: ['Chest tightness', 'High BP', 'Palpitations', 'Shortness of breath'] },
  { nameEn: 'Interventional Cardiology & Angiography', nameUr: 'اینجیوگرافی و امراضِ قلب', scope: 'Coronary angiography, stenting evaluation, and acute cardiac stabilization.', symptoms: ['Angina pain', 'Abnormal ECG', 'Post-MI follow-up'] },
  { nameEn: 'Pulmonology & Respiratory Medicine', nameUr: 'امراضِ سینہ، دمہ و پھیپھڑے', scope: 'Asthma, COPD, smog-induced bronchitis, and tuberculosis respiratory care.', symptoms: ['Chronic cough', 'Asthma attack', 'Smog breathing distress'] },
  { nameEn: 'Gastroenterology & Hepatology', nameUr: 'امراضِ معدہ، آنت و جگر', scope: 'Hepatitis B/C, fatty liver, acidity, ulcers, and endoscopy guidance.', symptoms: ['Stomach pain', 'Acidity & reflux', 'Liver enzyme elevation'] },
  { nameEn: 'Nephrology & Renal Dialysis', nameUr: 'امراضِ گردہ و ڈائیلاسز', scope: 'CKD staging, dialysis coordination, electrolyte balance, and hypertension.', symptoms: ['Swelling in feet', 'High creatinine', 'Kidney dysfunction'] },
  { nameEn: 'Neurology & Stroke Management', nameUr: 'امراضِ دماغ، فالج و اعصاب', scope: 'Acute stroke thrombolysis triage, epilepsy, migraines, and neuropathy.', symptoms: ['Severe migraine', 'Sudden weakness', 'Seizures'] },
  { nameEn: 'Clinical Dermatology & Skin Diseases', nameUr: 'امراضِ جلد، ناخن و ایگزیما', scope: 'Eczema, fungal infections, psoriasis, and allergic skin conditions.', symptoms: ['Skin rash', 'Itching', 'Fungal patches'] },
  { nameEn: 'Aesthetic Dermatology & Cosmetology', nameUr: 'کاسمیٹک ڈرماتالوجی و اسکن کیئر', scope: 'Acne scar therapy, pigmentation management, and clinical dermatology.', symptoms: ['Acne scarring', 'Melasma', 'Hair thinning'] },
  { nameEn: 'Medical Oncology & Cancer Therapy', nameUr: 'کینسر کے امراض و کیموتھراپی', scope: 'Chemotherapy protocols, tumor board referrals, and supportive care.', symptoms: ['Biopsy follow-up', 'Chemotherapy consult', 'Unexplained weight loss'] },
  { nameEn: 'Rheumatology & Joint Autoimmune Care', nameUr: 'امراضِ جوڑ، یورک ایسڈ و گٹھیا', scope: 'Rheumatoid arthritis, gout/uric acid, lupus, and autoimmune joint pain.', symptoms: ['Morning joint stiffness', 'High uric acid', 'Swollen knuckles'] },
  { nameEn: 'Endocrinology & Thyroid Medicine', nameUr: 'ہارمونز، غدود و تھائیرائیڈ', scope: 'Thyroid disorders, PCOS hormonal care, adrenal and pituitary medicine.', symptoms: ['Thyroid swelling', 'Weight shifts', 'Hormonal imbalance'] },
  { nameEn: 'Infectious Diseases & Viral Fevers', nameUr: 'متعدی امراض، ڈینگی و وبائی بخار', scope: 'Dengue fever monitoring, typhoid resistance care, and seasonal infections.', symptoms: ['Low platelets', 'Dengue suspicion', 'Typhoid fever'] },
  { nameEn: 'Psychiatry & Behavioral Health', nameUr: 'نفسیات، ذہنی صحت و ڈپریشن', scope: 'Depression, anxiety, sleep disorders, and compassionate mental wellness.', symptoms: ['Insomnia', 'Panic attacks', 'Persistent sadness'] },
  { nameEn: 'Physical Medicine & Neuro-Rehabilitation', nameUr: 'فزیوتھراپی و بحالی جسمانی', scope: 'Post-stroke mobility, sciatica physical therapy, and sports recovery.', symptoms: ['Back pain', 'Post-fracture stiffness', 'Stroke rehab'] },
  { nameEn: 'Critical Care & Emergency ICU', nameUr: 'انتہائی نگہداشت و آئی سی یو میڈیسن', scope: 'Sepsis stabilization, ventilator support, and trauma ICU triage.', symptoms: ['Critical vitals', 'Acute breathlessness', 'ICU transfer'] },
  { nameEn: 'Geriatric & Palliative Care', nameUr: 'بزرگوں کی نگہداشت و تسکین بخش علاج', scope: 'Elderly polypharmacy review, memory care, and homebound comfort.', symptoms: ['Elderly weakness', 'Memory decline', 'Home care plan'] },
];

const SURGERY_DEPARTMENTS: Array<{ nameEn: string; nameUr: string; scope: string; symptoms: string[] }> = [
  { nameEn: 'Obstetrics & High-Risk Pregnancy', nameUr: 'زچہ و بچہ و پیچیدہ حمل کی نگہداشت', scope: 'Antenatal ultrasound, gestational diabetes, preeclampsia, and safe delivery.', symptoms: ['High-risk pregnancy', 'Pregnancy BP spike', 'Antenatal check'] },
  { nameEn: 'Gynaecology & Pelvic Surgery', nameUr: 'امراضِ نسواں و نسوانی سرجری', scope: 'Fibroids, ovarian cysts, pelvic pain, and minimally invasive gynecology.', symptoms: ['Pelvic pain', 'Irregular cycles', 'Fibroid evaluation'] },
  { nameEn: 'Normal Delivery & Natural Birth', nameUr: 'نارمل ڈلیوری و قدرتی ولادت', scope: '24/7 female-led labor support, respectful birth care, and postpartum recovery.', symptoms: ['Labor readiness', 'Third trimester check', 'Postpartum care'] },
  { nameEn: 'Maternal & Fetal Medicine', nameUr: 'صحتِ مادر و جنین پیری نیٹولوجی', scope: 'Anomaly scans, Doppler fetal monitoring, and twin pregnancy oversight.', symptoms: ['Fetal growth scan', 'Twin pregnancy', 'Rh incompatibility'] },
  { nameEn: 'Infertility & Reproductive Surgery', nameUr: 'بانجھ پن، آئی وی ایف و تولیدی سرجری', scope: 'Ovulation induction, IUI/IVF counseling, and reproductive laparoscopy.', symptoms: ['Fertility workup', 'PCOS fertility', 'Blocked tubes'] },
  { nameEn: 'General & Laparoscopic Surgery', nameUr: 'جنرل و لیپروسکوپک کیمرہ سرجری', scope: 'Keyhole gallbladder, appendix, hernia repair, and emergency surgery.', symptoms: ['Gallstones', 'Appendicitis pain', 'Hernia bulge'] },
  { nameEn: 'Orthopedic Surgery & Joint Replacement', nameUr: 'ہڈی، جوڑ و گھٹنہ سرجری', scope: 'Knee & hip replacement, ligament reconstruction, and arthritis surgery.', symptoms: ['Severe knee pain', 'ACL tear', 'Hip stiffness'] },
  { nameEn: 'Trauma & Complex Fracture Surgery', nameUr: 'فریکچر و ایمرجنسی ٹراما سرجری', scope: '24/7 road trauma fixation, pelvic fractures, and limb salvage.', symptoms: ['Bone fracture', 'Road accident trauma', 'Dislocation'] },
  { nameEn: 'Spine & Disc Surgery', nameUr: 'ریڑھ کی ہڈی و مہرہ آپریشن', scope: 'Lumbar disc herniation, cervical compression, and spinal stabilization.', symptoms: ['Sciatica pain', 'Leg numbness', 'Disc slip'] },
  { nameEn: 'Urology & Kidney Stone Laser Surgery', nameUr: 'یورولوجی و لیزر پتھری سرجری', scope: 'PCNL/URS laser lithotripsy, prostate care, and urinary tract surgery.', symptoms: ['Flank colic pain', 'Kidney stone', 'Urinary difficulty'] },
  { nameEn: 'Pediatric Surgery & Neonatal Operations', nameUr: 'بچوں و نوزائیدہ کی سرجری', scope: 'Pediatric hernia, congenital anomalies, and gentle child anesthesia.', symptoms: ['Child hernia', 'Undescended testis', 'Neonatal surgery'] },
  { nameEn: 'Neurosurgery & Brain Operations', nameUr: 'نیورو سرجری و دماغی آپریشن', scope: 'Head trauma, brain tumor resection, and hydrocephalus shunts.', symptoms: ['Head injury', 'Brain MRI consult', 'Persistent pressure headache'] },
  { nameEn: 'ENT, Head & Neck Surgery', nameUr: 'ناک، کان، گلا و سر گردن سرجری', scope: 'Tonsillectomy, sinus FESS surgery, ear microsurgery, and thyroidectomy.', symptoms: ['Chronic sinusitis', 'Recurrent tonsils', 'Hearing loss'] },
  { nameEn: 'Ophthalmology & Cataract Surgery', nameUr: 'آنکھ، پردہ بصارت و موتیا سرجری', scope: 'Phaco cataract surgery, glaucoma control, and diabetic retina care.', symptoms: ['Blurry vision', 'Cataract screening', 'Eye pressure'] },
  { nameEn: 'Laser Eye Surgery & Refractive Lasik', nameUr: 'لیزر چشم، عینک کا خاتمہ و لیزک', scope: 'LASIK, PRK vision correction, and corneal topography screening.', symptoms: ['Spectacle removal', 'Corneal evaluation', 'Blurry distance vision'] },
  { nameEn: 'Plastic, Aesthetic & Reconstructive Surgery', nameUr: 'پلاسٹک، کاسمیٹک و برنز سرجری', scope: 'Burn contracture release, cleft repair, and reconstructive microsurgery.', symptoms: ['Burn scar', 'Hand tendon injury', 'Cleft lip consult'] },
  { nameEn: 'Cutaneous Laser & Hair Restoration', nameUr: 'لیزر سرجری، پی آر پی و ہیئر ٹرانسپلانٹ', scope: 'FUE hair restoration, PRP therapy, and medical laser resurfacing.', symptoms: ['Hair loss', 'Scar revision', 'Laser skin procedure'] },
  { nameEn: 'Vascular & Endovascular Surgery', nameUr: 'خون کی نالیوں کی سرجری', scope: 'AV fistula for dialysis, varicose veins, and diabetic limb ischemia.', symptoms: ['Varicose veins', 'Dialysis fistula', 'Cold painful foot'] },
  { nameEn: 'Dental, Maxillofacial & Implant Surgery', nameUr: 'دندان و جبڑہ امپلانٹ سرجری', scope: 'Impacted wisdom teeth, jaw fracture fixation, and dental implants.', symptoms: ['Wisdom tooth pain', 'Jaw trauma', 'Missing tooth implant'] },
  { nameEn: 'Pediatric Orthopedics & Clubfoot', nameUr: 'بچوں کی ہڈی و پیدائشی نقائص سرجری', scope: 'Ponseti clubfoot casting, pediatric fractures, and developmental hip care.', symptoms: ['Clubfoot infant', 'Child limp', 'Pediatric bone growth'] },
];

function buildDoctorsForDept(deptIndex: number, category: DepartmentCategory): DoctorProfile[] {
  const doctors: DoctorProfile[] = [];
  for (let slot = 0; slot < 6; slot++) {
    const isFemale = category === 'surgery' && deptIndex <= 4 ? slot < 4 : slot % 2 === 1;
    const namePool = isFemale ? FEMALE_NAMES : MALE_NAMES;
    const baseName = namePool[(deptIndex * 3 + slot) % namePool.length];
    const hospital = GUJRANWALA_HOSPITALS[(deptIndex + slot) % GUJRANWALA_HOSPITALS.length];
    const feePkr = 1200 + ((deptIndex + slot) % 4) * 300;
    doctors.push({
      id: `doc-${category}-${deptIndex + 1}-${slot + 1}`,
      name: baseName,
      gender: isFemale ? 'female' : 'male',
      pmdcNumber: `PMDC-${41200 + deptIndex * 10 + slot}-P`,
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

export const ALL_DEPARTMENTS: ClinicalDepartment[] = [
  ...MEDICINE_DEPARTMENTS.map((d, idx) => ({
    id: idx + 1,
    slug: d.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: 'medicine' as const,
    ...d,
    doctors: buildDoctorsForDept(idx, 'medicine'),
  })),
  ...SURGERY_DEPARTMENTS.map((d, idx) => ({
    id: idx + 21,
    slug: d.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: 'surgery' as const,
    ...d,
    doctors: buildDoctorsForDept(idx, 'surgery'),
  })),
];

export interface PharmacyProduct {
  id: string;
  nameEn: string;
  nameUr: string;
  category: 'hardware' | 'medicine';
  originalPricePkr: number;
  subsidizedPricePkr: number;
  badge: string;
  description: string;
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
    description: 'Includes meter, 10 test strips, lancet device, and Urdu quick-start guide.',
  },
  {
    id: 'hw-omron-bp',
    nameEn: 'Omron HEM-7120 Automatic BP Monitor',
    nameUr: 'اومرون ڈیجیٹل بلڈ پریشر مانیٹر',
    category: 'hardware',
    originalPricePkr: 8600,
    subsidizedPricePkr: 4300,
    badge: '50% ShafiPharm Subsidy',
    description: 'Clinically validated hypertension detection with irregular heartbeat alert.',
  },
  {
    id: 'hw-littmann',
    nameEn: 'Littmann Classic III Stethoscope',
    nameUr: 'لٹمین کلاسک III سٹیتھوسکوپ',
    category: 'hardware',
    originalPricePkr: 24000,
    subsidizedPricePkr: 12000,
    badge: '50% Clinician Subsidy',
    description: 'Dual-sided tunable diaphragm for adult and pediatric auscultation.',
  },
  {
    id: 'hw-oximeter',
    nameEn: 'Fingertip Pulse Oximeter (SpO2)',
    nameUr: 'پلس آکسی میٹر (آکسیجن چیکر)',
    category: 'hardware',
    originalPricePkr: 2800,
    subsidizedPricePkr: 1400,
    badge: '50% ShafiPharm Subsidy',
    description: 'Instant blood oxygen saturation & pulse telemetry for respiratory triage.',
  },
  {
    id: 'hw-nebulizer',
    nameEn: 'Compressor Nebulizer System',
    nameUr: 'نیبلائزر مشین (بچوں و بڑوں کے لیے)',
    category: 'hardware',
    originalPricePkr: 6200,
    subsidizedPricePkr: 3100,
    badge: '50% ShafiPharm Subsidy',
    description: 'Adult & pediatric masks for asthma, smog bronchitis, and pediatric relief.',
  },
  {
    id: 'med-dengue-kit',
    nameEn: 'DRAP Verified Dengue & Hydration Care Pack',
    nameUr: 'ڈینگی اور بخار کیئر کٹ',
    category: 'medicine',
    originalPricePkr: 900,
    subsidizedPricePkr: 450,
    badge: 'DRAP Verified • Free Delivery: Model Town first',
    description: 'Oral rehydration salts, paracetamol tabs, and digital fever thermometer.',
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
