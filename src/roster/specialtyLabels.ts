export type RosterLang = "en" | "ur";

/**
 * English + Urdu names for every specialty key used in ShiftRule.specialty.
 * Covers the 40 Shafi Shifa departments plus emergency, family medicine,
 * neonatology, dental, pain, lab, nutrition and speech (48 keys).
 */
export const SPECIALTY_LABELS: Record<string, { en: string; ur: string }> = {
  // Core OPD & emergency
  general_medicine: { en: "Internal Medicine", ur: "جنرل فزیشن" },
  pediatrics: { en: "Paediatrics", ur: "امراضِ اطفال" },
  gynecology: { en: "Gynaecology & Obstetrics", ur: "امراضِ نسواں و زچگی" },
  orthopedics: { en: "Orthopaedic Surgery", ur: "ہڈی و جوڑ" },
  emergency_night: { en: "Emergency & Night Cover", ur: "ایمرجنسی" },
  cardiology: { en: "Cardiology", ur: "امراضِ قلب" },
  ent: { en: "ENT (Ear, Nose & Throat)", ur: "ناک، کان، گلا" },
  ophthalmology: { en: "Ophthalmology (Eye)", ur: "امراضِ چشم" },
  dermatology: { en: "Dermatology (Skin)", ur: "امراضِ جلد" },
  dental: { en: "Dental Surgery", ur: "دندان ساز" },
  pulmonology: { en: "Pulmonology (Chest)", ur: "امراضِ سینہ" },
  psychiatry: { en: "Psychiatry", ur: "نفسیاتی امراض" },
  urology: { en: "Urology", ur: "امراضِ گردہ و مثانہ" },
  general_surgery: { en: "General Surgery", ur: "جنرل سرجری" },

  // Medical subspecialties
  neurology: { en: "Neurology", ur: "امراضِ اعصاب" },
  nephrology: { en: "Nephrology", ur: "امراضِ گردہ" },
  gastroenterology: { en: "Gastroenterology", ur: "امراضِ معدہ و جگر" },
  endocrinology: { en: "Endocrinology & Diabetes", ur: "ذیابیطس و ہارمونز" },
  oncology: { en: "Oncology", ur: "امراضِ سرطان" },
  rheumatology: { en: "Rheumatology", ur: "جوڑوں کے امراض" },
  hematology: { en: "Haematology", ur: "امراضِ خون" },
  infectious_diseases: { en: "Infectious Diseases", ur: "متعدی امراض" },
  neonatology: { en: "Neonatology", ur: "نوزائیدہ بچوں کے امراض" },
  family_medicine: { en: "Family Medicine", ur: "فیملی میڈیسن" },

  // Surgical & critical care
  neurosurgery: { en: "Neurosurgery", ur: "نیورو سرجری" },
  pediatric_surgery: { en: "Paediatric Surgery", ur: "بچوں کی سرجری" },
  plastic_surgery: { en: "Plastic & Reconstructive Surgery", ur: "پلاسٹک سرجری" },
  vascular_surgery: { en: "Vascular Surgery", ur: "شریانوں کی سرجری" },
  cardiac_surgery: { en: "Cardiothoracic Surgery", ur: "دل و سینہ کی سرجری" },
  anesthesiology: { en: "Anaesthesiology", ur: "بے ہوشی کے ماہر" },
  pain_management: { en: "Pain Management", ur: "درد کا علاج" },

  // Diagnostics & allied health
  radiology: { en: "Radiology & Ultrasound", ur: "ریڈیالوجی و الٹراساؤنڈ" },
  pathology: { en: "Pathology & Lab", ur: "پیتھالوجی و لیب" },
  physiotherapy: { en: "Physical Rehabilitation", ur: "بحالی و فزیوتھراپی" },
  clinical_nutrition: { en: "Clinical Nutrition", ur: "غذائیت و ڈائٹ" },
  speech_therapy: { en: "Speech & Audiology", ur: "گویائی و سماعت" },

  // Added for the 40-department list
  geriatrics: { en: "Geriatrics", ur: "بزرگوں کے امراض" },
  immunology: { en: "Immunology", ur: "مدافعتی نظام کے امراض" },
  allergy: { en: "Allergy", ur: "الرجی" },
  palliative_care: { en: "Palliative Care", ur: "تسکینی نگہداشت" },
  surgical_oncology: { en: "Surgical Oncology", ur: "سرطان کی سرجری" },
  trauma_surgery: { en: "Trauma Surgery", ur: "حادثاتی سرجری" },
  oral_maxillofacial: { en: "Oral & Maxillofacial Surgery", ur: "منہ و جبڑے کی سرجری" },
  bariatric_surgery: { en: "Bariatric Surgery", ur: "موٹاپے کی سرجری" },
  colorectal_surgery: { en: "Colorectal Surgery", ur: "بڑی آنت کی سرجری" },
  transplant_surgery: { en: "Transplant Surgery", ur: "اعضا کی پیوندکاری" },
  hand_surgery: { en: "Micro & Hand Surgery", ur: "ہاتھ و مائیکرو سرجری" },
  gynecologic_oncology: { en: "Gynaecologic Oncology", ur: "نسوانی سرطان" },
};

/**
 * The 40 departments, in the order of the Shafi Shifa department chart
 * (first 20 medical & diagnostic, last 20 surgical). Corrected from the
 * original chart: "Cynecology" -> Gynaecology, British spellings throughout.
 */
export const SHAFI_SHIFA_40_DEPARTMENTS = [
  "general_medicine", "cardiology", "neurology", "pediatrics", "geriatrics", "dermatology", "psychiatry", "pulmonology",
  "gastroenterology", "nephrology", "oncology", "hematology", "endocrinology", "rheumatology", "immunology", "infectious_diseases",
  "allergy", "physiotherapy", "palliative_care", "radiology", "general_surgery", "orthopedics", "cardiac_surgery", "neurosurgery",
  "pediatric_surgery", "plastic_surgery", "vascular_surgery", "surgical_oncology", "urology", "trauma_surgery", "gynecology", "ophthalmology",
  "ent", "oral_maxillofacial", "anesthesiology", "bariatric_surgery", "colorectal_surgery", "transplant_surgery", "hand_surgery", "gynecologic_oncology",
] as const;

/**
 * Everyday names a patient in Gujranwala would use, in English and Urdu.
 * These are what the public pages show; the medical name is shown smaller.
 */
export const PLAIN_LABELS: Record<string, { en: string; ur: string }> = {
  emergency_night: { en: "Emergency", ur: "ایمرجنسی" },
  general_medicine: { en: "General physician (medicine)", ur: "جنرل فزیشن (میڈیسن)" },
  cardiology: { en: "Heart", ur: "دل کے امراض" },
  neurology: { en: "Brain & nerves", ur: "دماغ اور اعصاب" },
  pediatrics: { en: "Children", ur: "بچوں کے امراض" },
  geriatrics: { en: "Elderly care", ur: "بزرگوں کا علاج" },
  dermatology: { en: "Skin & hair", ur: "جلد اور بال" },
  psychiatry: { en: "Mental health", ur: "ذہنی صحت" },
  pulmonology: { en: "Chest, lungs & asthma", ur: "سینہ، پھیپھڑے اور دمہ" },
  gastroenterology: { en: "Stomach & liver", ur: "معدہ اور جگر" },
  nephrology: { en: "Kidneys & dialysis", ur: "گردے اور ڈائیلاسز" },
  oncology: { en: "Cancer", ur: "کینسر" },
  hematology: { en: "Blood diseases", ur: "خون کے امراض" },
  endocrinology: { en: "Sugar, thyroid & hormones", ur: "شوگر، تھائیرائیڈ اور ہارمون" },
  rheumatology: { en: "Joint pain & arthritis", ur: "جوڑوں کا درد اور گٹھیا" },
  immunology: { en: "Immunity", ur: "قوتِ مدافعت" },
  infectious_diseases: { en: "Fever & infections", ur: "بخار اور انفیکشن" },
  allergy: { en: "Allergy", ur: "الرجی" },
  physiotherapy: { en: "Physiotherapy", ur: "فزیوتھراپی" },
  palliative_care: { en: "Comfort care in serious illness", ur: "شدید بیماری میں آرام کا علاج" },
  radiology: { en: "X-ray & ultrasound", ur: "ایکسرے اور الٹراساؤنڈ" },
  general_surgery: { en: "Surgery (operations)", ur: "جنرل سرجری (آپریشن)" },
  orthopedics: { en: "Bones & joints", ur: "ہڈی اور جوڑ" },
  cardiac_surgery: { en: "Heart & chest operations", ur: "دل اور سینے کا آپریشن" },
  neurosurgery: { en: "Brain & spine operations", ur: "دماغ اور ریڑھ کی ہڈی کا آپریشن" },
  pediatric_surgery: { en: "Children's operations", ur: "بچوں کا آپریشن" },
  plastic_surgery: { en: "Burns & plastic surgery", ur: "جلنے کا علاج اور پلاسٹک سرجری" },
  vascular_surgery: { en: "Veins & arteries", ur: "رگوں کا آپریشن" },
  surgical_oncology: { en: "Cancer operations", ur: "کینسر کا آپریشن" },
  urology: { en: "Kidney stones & urine problems", ur: "پتھری اور پیشاب کے مسائل" },
  trauma_surgery: { en: "Accidents & injuries", ur: "حادثے اور چوٹیں" },
  gynecology: { en: "Women & pregnancy (lady doctor)", ur: "زچہ و بچہ (لیڈی ڈاکٹر)" },
  ophthalmology: { en: "Eyes", ur: "آنکھیں" },
  ent: { en: "Ear, nose & throat", ur: "ناک، کان، گلا" },
  oral_maxillofacial: { en: "Teeth & jaw", ur: "دانت اور جبڑا" },
  anesthesiology: { en: "Anaesthesia (for operations)", ur: "بے ہوشی (آپریشن کے لیے)" },
  bariatric_surgery: { en: "Weight-loss operation", ur: "وزن کم کرنے کا آپریشن" },
  colorectal_surgery: { en: "Piles & bowel operations", ur: "بواسیر اور آنتوں کا آپریشن" },
  transplant_surgery: { en: "Organ transplant", ur: "اعضا کی پیوندکاری" },
  hand_surgery: { en: "Hand operations", ur: "ہاتھ کا آپریشن" },
  gynecologic_oncology: { en: "Women's cancer", ur: "خواتین کا کینسر" },
  family_medicine: { en: "Family doctor", ur: "فیملی ڈاکٹر" },
  neonatology: { en: "Newborn babies", ur: "نوزائیدہ بچے" },
  dental: { en: "Teeth", ur: "دانت" },
  pain_management: { en: "Pain clinic", ur: "درد کا علاج" },
  pathology: { en: "Lab tests", ur: "لیبارٹری ٹیسٹ" },
  clinical_nutrition: { en: "Diet & nutrition", ur: "خوراک اور غذائیت" },
  speech_therapy: { en: "Speech & hearing", ur: "بولنا اور سننا" },
};

/** The medical (textbook) name, e.g. "Cardiology". */
export function medicalLabel(key: string, lang: RosterLang): string {
  const known = SPECIALTY_LABELS[key.toLowerCase()];
  return known ? known[lang] : titleCase(key);
}

function titleCase(key: string): string {
  return key
    .split("_")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function isKnownSpecialty(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(SPECIALTY_LABELS, key.toLowerCase());
}

/** The everyday name the public pages show, e.g. "Heart" / "دل کے امراض". */
export function specialtyLabel(key: string, lang: RosterLang): string {
  const k = key.toLowerCase();
  return PLAIN_LABELS[k]?.[lang] ?? SPECIALTY_LABELS[k]?.[lang] ?? titleCase(key);
}

export const MEDICAL_DEPARTMENTS = SHAFI_SHIFA_40_DEPARTMENTS.slice(0, 20);
export const SURGICAL_DEPARTMENTS = SHAFI_SHIFA_40_DEPARTMENTS.slice(20);

/**
 * Departments that must be covered every hour of every day. Cover is stitched
 * together from different consultants at different hospitals, shift by shift.
 */
export const MANDATORY_24X7_DEPARTMENTS = [
  "emergency_night",
  "general_medicine",
  "pediatrics",
  "gynecology",
  "general_surgery",
  "orthopedics",
  "anesthesiology",
  "cardiology",
] as const;

export function isMandatory24x7(key: string): boolean {
  return (MANDATORY_24X7_DEPARTMENTS as readonly string[]).includes(key);
}
