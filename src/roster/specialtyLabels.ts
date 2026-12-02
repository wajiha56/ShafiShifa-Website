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

export function isKnownSpecialty(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(SPECIALTY_LABELS, key.toLowerCase());
}

export function specialtyLabel(key: string, lang: RosterLang): string {
  const known = SPECIALTY_LABELS[key.toLowerCase()];
  if (known) return known[lang];
  // Unknown keys: "sports_medicine" -> "Sports Medicine"
  return key
    .split("_")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export const MEDICAL_DEPARTMENTS = SHAFI_SHIFA_40_DEPARTMENTS.slice(0, 20);
export const SURGICAL_DEPARTMENTS = SHAFI_SHIFA_40_DEPARTMENTS.slice(20);
