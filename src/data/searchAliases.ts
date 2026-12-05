import { EXTENDED_ID_TO_KEY } from './shafiDepartments';

/**
 * Everyday words patients actually type, in English, Urdu and Roman Urdu, mapped to the departments
 * that see them. "dil" or "دل" finds Cardiology, "bukhar" finds fevers, "bacha" finds child doctors.
 *
 * `hub` lists the start of department names in src/data/departments.ts (the main directory);
 * `ids` lists departmentId values in src/data/departmentsExtended.ts (the sample clinician list).
 * This is for finding the right department only. It is not a diagnosis.
 */
export interface SearchAlias {
  words: string[];
  hub: string[];
  ids: string[];
  /** Roster specialty slugs (public/specialty-icons/<slug>.webp) for these words. */
  icons?: string[];
}

export const SEARCH_ALIASES: SearchAlias[] = [
  {
    words: ['heart', 'dil', 'دل', 'chest pain', 'seene mein dard', 'blood pressure', 'bp', 'بلڈ پریشر', 'hypertension',
      'chhati ka dard', 'chhati mein dard', 'چھاتی میں درد', 'dil ka dard', 'dil ki dhadkan', 'dhadkan', 'دھڑکن', 'bp high', 'bp low', 'heart attack', 'dil ka dora', 'دل کا دورہ'],
    hub: ['Clinical Cardiology', 'Interventional Cardiology'],
    ids: ['cardiology'],
  },
  {
    words: ['child', 'children', 'kid', 'bacha', 'bachay', 'bachi', 'بچہ', 'بچے', 'بچی', 'vaccination', 'ٹیکے', 'teeka',
      'bachon ka doctor', 'bachon ka', 'بچوں کا ڈاکٹر', 'bachon', 'munna', 'munni', 'child specialist'],
    hub: ['Pediatrics & Child Health', 'Pediatric Surgery', 'Pediatric Orthopedics'],
    ids: ['pediatrics', 'pediatric-surgery'],
  },
  { words: ['newborn', 'baby', 'nomolood', 'نومولود', 'نوزائیدہ'], hub: ['Neonatology', 'Pediatrics & Child Health'], ids: ['pediatrics'] },
  {
    words: ['skin', 'jild', 'جلد', 'itch', 'kharish', 'خارش', 'rash', 'pimples', 'daane', 'دانے', 'acne',
      'phunsi', 'پھنسی', 'chambal', 'چنبل', 'daad', 'داد', 'khujli', 'کھجلی'],
    hub: ['Clinical Dermatology', 'Aesthetic Dermatology'],
    ids: ['dermatology'],
  },
  { words: ['hair', 'baal', 'بال', 'ganja', 'گنج'], hub: ['Cutaneous Laser & Hair', 'Clinical Dermatology'], ids: ['dermatology'] },
  {
    words: ['eye', 'eyes', 'aankh', 'ankh', 'آنکھ', 'nazar', 'نظر', 'ainak', 'عینک', 'cataract', 'motia', 'موتیا',
      'aankhon ka doctor', 'آنکھوں کا ڈاکٹر', 'nazar kamzor', 'dhundla', 'دھندلا'],
    hub: ['Ophthalmology', 'Laser Eye Surgery'],
    ids: ['ophthalmology'],
  },
  {
    words: ['ear', 'nose', 'throat', 'kaan', 'kan', 'کان', 'naak', 'ناک', 'gala', 'گلا', 'tonsil', 'sinus',
      'kaan dard', 'کان درد', 'gala kharab', 'گلا خراب', 'nakseer', 'نکسیر', 'behra', 'بہرا'],
    hub: ['ENT, Head & Neck'],
    ids: ['ent'],
  },
  { words: ['teeth', 'tooth', 'daant', 'دانت', 'dentist', 'dant', 'daant dard', 'دانت درد', 'masoray', 'مسوڑے', 'daarh', 'داڑھ'], hub: ['Dental, Maxillofacial'], ids: ['oral-maxillofacial-surgery'] },
  {
    words: ['bone', 'bones', 'haddi', 'ہڈی', 'fracture', 'joint', 'joints', 'jor', 'جوڑ', 'knee', 'ghutna', 'گھٹنا',
      'haddi jor', 'haddi toot', 'ہڈی ٹوٹ', 'joron ka dard', 'جوڑوں کا درد', 'ghutnay', 'گھٹنے', 'moch', 'موچ'],
    hub: ['Orthopedic Surgery', 'Trauma & Complex Fracture', 'Rheumatology'],
    ids: ['orthopedics', 'trauma-limb-reconstruction', 'rheumatology'],
  },
  { words: ['back pain', 'kamar', 'کمر', 'spine', 'disc', 'sciatica', 'kamar dard', 'کمر درد', 'gardan dard', 'گردن درد'], hub: ['Spine & Disc', 'Orthopedic Surgery'], ids: ['spine-surgery', 'orthopedics'] },
  {
    words: ['stomach', 'pait', 'pet dard', 'پیٹ', 'maida', 'meda', 'معدہ', 'liver', 'jigar', 'جگر', 'diarrhoea', 'diarrhea', 'dast', 'دست', 'hepatitis', 'yarqan', 'یرقان', 'jaundice',
      'pait dard', 'پیٹ درد', 'qabz', 'قبض', 'ulti', 'الٹی', 'tezabiyat', 'تیزابیت', 'badhazmi', 'بدہضمی'],
    hub: ['Gastroenterology'],
    ids: ['gastroenterology'],
  },
  {
    words: ['kidney', 'gurda', 'gurde', 'گردہ', 'گردے', 'stone', 'pathri', 'پتھری', 'dialysis', 'urine', 'peshab', 'پیشاب', 'peshab mein jalan', 'پیشاب میں جلن', 'gurdon ka dard'],
    hub: ['Nephrology', 'Urology'],
    ids: ['nephrology', 'urology'],
  },
  {
    words: ['sugar', 'diabetes', 'shugar', 'شوگر', 'ذیابیطس', 'thyroid', 'تھائیرائیڈ', 'sugar ka doctor', 'شوگر کا ڈاکٹر', 'gillar', 'گلہڑ'],
    hub: ['Diabetology', 'Endocrinology'],
    ids: ['diabetology', 'endocrinology'],
  },
  {
    words: ['fever', 'bukhar', 'بخار', 'dengue', 'ڈینگی', 'typhoid', 'ٹائیفائیڈ', 'malaria', 'ملیریا', 'tez bukhar', 'تیز بخار', 'bukhaar'],
    hub: ['Infectious Diseases', 'Internal Medicine'],
    ids: ['infectious-diseases', 'internal-medicine'],
  },
  {
    words: ['cough', 'khansi', 'کھانسی', 'asthma', 'dama', 'دمہ', 'saans', 'سانس', 'breathing', 'tb', 'smog',
      'saans phoolna', 'سانس پھولنا', 'balgham', 'بلغم', 'nimonia', 'نمونیا'],
    hub: ['Pulmonology'],
    ids: ['pulmonology'],
  },
  {
    words: ['pregnancy', 'pregnant', 'hamal', 'حمل', 'delivery', 'zachgi', 'زچگی', 'umeed se', 'امید سے'],
    hub: ['Obstetrics', 'Normal Delivery', 'Maternal & Fetal'],
    ids: ['obstetrics-gynecology'],
  },
  {
    words: ['women', 'lady doctor', 'periods', 'mahwari', 'ماہواری', 'gynae', 'zanana', 'زنانہ', 'aurton ki doctor', 'aurton ka doctor', 'عورتوں کی ڈاکٹر', 'aurton'],
    hub: ['Gynaecology', 'Obstetrics'],
    ids: ['obstetrics-gynecology'],
  },
  { words: ['infertility', 'aulad', 'اولاد', 'be aulad', 'بے اولاد'], hub: ['Infertility'], ids: ['obstetrics-gynecology'] },
  {
    words: ['headache', 'sar dard', 'سر درد', 'migraine', 'fits', 'mirgi', 'مرگی', 'stroke', 'falij', 'فالج', 'sir dard', 'chakkar', 'چکر', 'sar chakrana', 'sun hona', 'سن ہونا'],
    hub: ['Neurology'],
    ids: ['neurology'],
  },
  {
    words: ['depression', 'anxiety', 'stress', 'tension', 'neend', 'نیند', 'ذہنی', 'نفسیاتی', 'ghabrahat', 'گھبراہٹ', 'udasi', 'اداسی', 'nasha', 'نشہ'],
    hub: ['Psychiatry'],
    ids: ['psychiatry'],
  },
  { words: ['cancer', 'kansar', 'کینسر', 'tumour', 'tumor', 'رسولی', 'rasoli'], hub: ['Medical Oncology'], ids: ['oncology-supportive-care', 'surgical-oncology'] },
  { words: ['elderly', 'old age', 'buzurg', 'بزرگ'], hub: ['Geriatric'], ids: ['geriatric-medicine'] },
  {
    words: ['emergency', 'accident', 'haadsa', 'حادثہ', 'ایمرجنسی', 'injury', 'chot', 'چوٹ', 'zakhmi', 'زخمی', 'jal gaya', 'جل گیا'],
    hub: ['Critical Care & Emergency', 'Trauma & Complex Fracture'],
    ids: ['emergency-medicine', 'trauma-limb-reconstruction'],
  },
  { words: ['general', 'physician', 'gp', 'jinral', 'جنرل', 'flu', 'zukam', 'نزلہ', 'زکام', 'nazla', 'kamzori', 'کمزوری', 'jism dard', 'جسم درد', 'thakan', 'تھکن'], hub: ['Internal Medicine'], ids: ['internal-medicine', 'family-medicine'] },
  {
    words: ['surgery', 'operation', 'opreshan', 'آپریشن', 'appendix', 'hernia', 'gallbladder', 'pitta', 'پتہ'],
    hub: ['General & Laparoscopic'],
    ids: ['general-surgery'],
  },
];

/**
 * The aliases a search matches. Whole words win; only when no whole word matches does the start of a
 * word count (from 3 letters), so "kan" means ear, not the start of "kansar".
 */
export function matchAliases(query: string): SearchAlias[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const tokens = q.split(/\s+/);
  const exact = SEARCH_ALIASES.filter((a) =>
    a.words.some((w) => (w.includes(' ') ? q.includes(w) : tokens.includes(w))),
  );
  if (exact.length) return exact;
  return SEARCH_ALIASES.filter((a) =>
    a.words.some((w) => (w.includes(' ') ? q.length >= 3 && w.startsWith(q) : tokens.some((t) => t.length >= 3 && w.startsWith(t)))),
  );
}

/** True when a department name (main directory) is one the search's everyday words point to. */
export function aliasMatchesDepartment(query: string, nameEn: string): boolean {
  return matchAliases(query).some((a) => a.hub.some((h) => nameEn.startsWith(h)));
}

/** True when a sample clinician's departmentId is one the search's everyday words point to. */
export function aliasMatchesDepartmentId(query: string, id: string): boolean {
  return matchAliases(query).some((a) => a.ids.includes(id));
}

/**
 * True when the search's everyday words point to this department of the one list
 * (src/data/shafiDepartments.ts), via the clinician ids each alias names.
 */
export function aliasMatchesDepartmentKey(query: string, key: string): boolean {
  return matchAliases(query).some((a) => a.ids.some((id) => EXTENDED_ID_TO_KEY[id] === key));
}

/** Roster specialty slugs per sample-registry department id, for icons and the live roster filter. */
const ID_TO_SLUG: Record<string, string> = {
  cardiology: 'cardiology', pediatrics: 'pediatrics', 'pediatric-surgery': 'pediatric_surgery', dermatology: 'dermatology',
  ophthalmology: 'ophthalmology', ent: 'ent', 'oral-maxillofacial-surgery': 'oral_maxillofacial', orthopedics: 'orthopedics',
  'trauma-limb-reconstruction': 'trauma_surgery', rheumatology: 'rheumatology', 'spine-surgery': 'neurosurgery',
  gastroenterology: 'gastroenterology', nephrology: 'nephrology', urology: 'urology', diabetology: 'endocrinology',
  endocrinology: 'endocrinology', 'infectious-diseases': 'infectious_diseases', 'internal-medicine': 'general_medicine',
  pulmonology: 'pulmonology', 'obstetrics-gynecology': 'gynecology', neurology: 'neurology', psychiatry: 'psychiatry',
  'oncology-supportive-care': 'oncology', 'surgical-oncology': 'surgical_oncology', 'geriatric-medicine': 'geriatrics',
  'emergency-medicine': 'trauma_surgery', 'family-medicine': 'general_medicine', 'general-surgery': 'general_surgery',
};

/**
 * Words that can mean an emergency is happening now: chest pain, stroke signs, not breathing, fainting.
 * They do not diagnose anything. They only move Rescue 1122 and 24-hour emergency cover to the top,
 * above routine clinic listings, in case it is urgent.
 */
export const RED_FLAG_WORDS: string[] = [
  'chest pain', 'seene mein dard', 'seene me dard', 'سینے میں درد', 'سینے میں تکلیف',
  'heart attack', 'dil ka dora', 'دل کا دورہ',
  'chhati mein dard', 'chhati ka dard', 'چھاتی میں درد',
  'stroke', 'falij', 'فالج', 'munh terha', 'منہ ٹیڑھا', 'lakwa', 'لقوہ',
  'cannot breathe', "can't breathe", 'saans nahi', 'سانس نہیں', 'saans band', 'سانس بند', 'سانس پھول',
  'unconscious', 'behosh', 'behoshi', 'بے ہوش', 'بے ہوشی',
  'bleeding', 'khoon beh', 'خون بہہ',
];

export interface ClinicalAliasResult {
  aliases: SearchAlias[];
  /** Roster specialty slugs the words point to, without repeats. */
  specialties: string[];
  /** True when the words can mean an emergency now (see RED_FLAG_WORDS). */
  urgentRedFlag: boolean;
}

/** Everyday words to departments, roster specialties and an emergency flag. Never a diagnosis. */
export function resolveClinicalAliases(query: string): ClinicalAliasResult {
  const q = query.trim().toLowerCase();
  const aliases = matchAliases(q);
  const specialties = [
    ...new Set(aliases.flatMap((a) => a.icons ?? a.ids.map((id) => ID_TO_SLUG[id]).filter(Boolean))),
  ];
  const urgentRedFlag = q.length >= 3 && RED_FLAG_WORDS.some((w) => q.includes(w));
  return { aliases, specialties, urgentRedFlag };
}

/** The icon for a roster specialty slug, or null. */
export function specialtyIconPath(slug: string): string {
  return `/specialty-icons/${slug}.webp`;
}
