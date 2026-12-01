/**
 * SHAFI FARM: showcase of home-care kits and health gadgets, imported directly from China at low prices.
 * Shafi Farm only SHOWS items and explains their use. Buying happens on ShafiPharm (shafipharm.com and its app).
 * Shown on the Honeybee Code Studio website AND the Shafi Shifa website/app. This file is identical in both repos.
 *
 * Medical review: kit contents are a DRAFT until Dr. Tayyab Arif Butt reviews them.
 * When he has reviewed the list, set reviewedAt (e.g. '2026-12-05'). Only then does the site say
 * "Recommended by Dr. Tayyab Arif Butt". Never show that badge for a list he has not reviewed.
 */

export const SHAFI_FARM_REVIEW = {
  reviewer: 'Dr. Tayyab Arif Butt',
  reviewedAt: null as string | null,
};

export type AgeGroup = 'newborn' | 'child' | 'adult' | 'elderly';
export type ConditionId =
  | 'diabetes'
  | 'heart-bp'
  | 'breathing'
  | 'mobility'
  | 'wound-surgery'
  | 'bedridden'
  | 'fever-infection';

export const AGE_GROUPS: { id: AgeGroup; en: string; ur: string }[] = [
  { id: 'newborn', en: 'Newborn & baby', ur: 'نومولود و شیر خوار' },
  { id: 'child', en: 'Children', ur: 'بچے' },
  { id: 'adult', en: 'Adults', ur: 'بالغ افراد' },
  { id: 'elderly', en: 'Elderly (60+)', ur: 'بزرگ (60+)' },
];

export const CONDITIONS: { id: ConditionId; en: string; ur: string }[] = [
  { id: 'diabetes', en: 'Diabetes', ur: 'شوگر' },
  { id: 'heart-bp', en: 'Heart & blood pressure', ur: 'دل و بلڈ پریشر' },
  { id: 'breathing', en: 'Asthma & breathing', ur: 'دمہ و سانس' },
  { id: 'mobility', en: 'Joints & mobility', ur: 'جوڑ و چلنا پھرنا' },
  { id: 'wound-surgery', en: 'After surgery & wounds', ur: 'آپریشن کے بعد و زخم' },
  { id: 'bedridden', en: 'Bedridden care', ur: 'بستر پر مریض کی دیکھ بھال' },
  { id: 'fever-infection', en: 'Fever & infections', ur: 'بخار و انفیکشن' },
];

export interface ShowcaseItem {
  id: string;
  name: string;
  nameUr: string;
  utility: string;      // what it is for, in one plain sentence
  icon: string;         // lucide icon name, mapped in the component
  ages: AgeGroup[];
  conditions: ConditionId[];
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  { id: 'bp-monitor', name: 'Digital BP monitor (upper arm)', nameUr: 'ڈیجیٹل بلڈ پریشر مانیٹر', utility: 'Check blood pressure at home and keep a record to show your doctor.', icon: 'HeartPulse', ages: ['adult', 'elderly'], conditions: ['heart-bp'] },
  { id: 'glucometer', name: 'Glucometer with strips', nameUr: 'گلوکومیٹر مع اسٹرپس', utility: 'Check blood sugar at home; helps your doctor adjust treatment.', icon: 'Droplet', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes'] },
  { id: 'pulse-oximeter', name: 'Pulse oximeter', nameUr: 'پلس آکسی میٹر', utility: 'Shows oxygen level and pulse in seconds from a fingertip.', icon: 'Activity', ages: ['child', 'adult', 'elderly'], conditions: ['breathing', 'heart-bp', 'fever-infection'] },
  { id: 'thermometer', name: 'Digital / forehead thermometer', nameUr: 'ڈیجیٹل تھرمامیٹر', utility: 'Measure fever quickly and safely, including for children.', icon: 'Thermometer', ages: ['newborn', 'child', 'adult', 'elderly'], conditions: ['fever-infection'] },
  { id: 'nebulizer', name: 'Compressor nebulizer', nameUr: 'نیبولائزر', utility: 'Turns prescribed medicine into mist for easier breathing.', icon: 'Wind', ages: ['child', 'adult', 'elderly'], conditions: ['breathing'] },
  { id: 'spacer', name: 'Inhaler spacer with mask', nameUr: 'اسپیسر مع ماسک', utility: 'Helps children and elders take inhaler medicine properly.', icon: 'Wind', ages: ['child', 'elderly'], conditions: ['breathing'] },
  { id: 'steam-inhaler', name: 'Steam inhaler', nameUr: 'بھاپ لینے کا آلہ', utility: 'Comfortable steam for blocked nose and cold.', icon: 'CloudFog', ages: ['child', 'adult', 'elderly'], conditions: ['breathing', 'fever-infection'] },
  { id: 'weighing-scale', name: 'Digital weighing scale', nameUr: 'ڈیجیٹل وزن مشین', utility: 'Track weight, important in diabetes, heart and kidney care.', icon: 'Scale', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes', 'heart-bp'] },
  { id: 'baby-scale', name: 'Baby weighing scale', nameUr: 'بچوں کی وزن مشین', utility: 'Follow a baby’s growth between check-ups.', icon: 'Baby', ages: ['newborn'], conditions: [] },
  { id: 'nasal-aspirator', name: 'Baby nasal aspirator', nameUr: 'بچوں کا ناک صاف کرنے کا آلہ', utility: 'Gently clears a baby’s blocked nose.', icon: 'Baby', ages: ['newborn'], conditions: ['fever-infection'] },
  { id: 'pill-organizer', name: 'Weekly pill organizer', nameUr: 'ہفتہ وار گولیوں کا ڈبہ', utility: 'Prevents missed or double doses.', icon: 'Pill', ages: ['adult', 'elderly'], conditions: ['diabetes', 'heart-bp'] },
  { id: 'insulin-cooler', name: 'Insulin cooler bag', nameUr: 'انسولین کولر بیگ', utility: 'Keeps insulin cool while travelling or in hot weather.', icon: 'Snowflake', ages: ['child', 'adult', 'elderly'], conditions: ['diabetes'] },
  { id: 'walker', name: 'Walker / walking stick', nameUr: 'واکر / چھڑی', utility: 'Safer walking and fewer falls.', icon: 'Footprints', ages: ['elderly'], conditions: ['mobility', 'wound-surgery'] },
  { id: 'wheelchair', name: 'Foldable wheelchair', nameUr: 'فولڈنگ وہیل چیئر', utility: 'Moving around home and to appointments.', icon: 'Accessibility', ages: ['adult', 'elderly'], conditions: ['mobility', 'bedridden', 'wound-surgery'] },
  { id: 'support-belt', name: 'Knee / back support', nameUr: 'گھٹنے / کمر کی سپورٹ', utility: 'Support for painful joints during daily activity.', icon: 'ShieldPlus', ages: ['adult', 'elderly'], conditions: ['mobility'] },
  { id: 'shower-chair', name: 'Shower chair', nameUr: 'نہانے کی کرسی', utility: 'Safe bathing for elders and patients.', icon: 'Armchair', ages: ['elderly'], conditions: ['mobility', 'bedridden'] },
  { id: 'air-mattress', name: 'Air mattress (anti-bedsore)', nameUr: 'ایئر میٹرس', utility: 'Reduces pressure sores for patients who stay in bed.', icon: 'BedDouble', ages: ['adult', 'elderly'], conditions: ['bedridden'] },
  { id: 'underpads', name: 'Adult diapers & underpads', nameUr: 'بالغوں کے ڈائپر و انڈرپیڈ', utility: 'Hygiene and dignity for bedridden patients.', icon: 'BedDouble', ages: ['elderly'], conditions: ['bedridden'] },
  { id: 'dressing-kit', name: 'Wound dressing kit', nameUr: 'زخم کی پٹی کا کٹ', utility: 'Clean gauze, tape and antiseptic for dressing changes.', icon: 'Bandage', ages: ['child', 'adult', 'elderly'], conditions: ['wound-surgery', 'bedridden'] },
  { id: 'gloves-sanitizer', name: 'Gloves & hand sanitizer', nameUr: 'دستانے و سینیٹائزر', utility: 'Protects patient and carer from infection.', icon: 'Hand', ages: ['adult', 'elderly'], conditions: ['wound-surgery', 'bedridden', 'fever-infection'] },
  { id: 'heating-pad', name: 'Hot water bag / heating pad', nameUr: 'گرم پانی کی بوتل', utility: 'Warmth for aches and stiff joints.', icon: 'Flame', ages: ['adult', 'elderly'], conditions: ['mobility'] },
  { id: 'first-aid-box', name: 'Family first-aid box', nameUr: 'فرسٹ ایڈ باکس', utility: 'Everything for small cuts, burns and sprains in one box.', icon: 'BriefcaseMedical', ages: ['child', 'adult', 'elderly'], conditions: ['wound-surgery'] },
  { id: 'stethoscope', name: 'Stethoscope (for trained carers)', nameUr: 'اسٹیتھوسکوپ', utility: 'For home nurses and trained carers checking patients.', icon: 'Stethoscope', ages: ['adult', 'elderly'], conditions: ['heart-bp', 'breathing'] },
];

export interface HomeKit {
  id: string;
  name: string;
  nameUr: string;
  forWhom: string;
  items: string[]; // ShowcaseItem ids
}

export const HOME_KITS: HomeKit[] = [
  { id: 'elderly-care', name: 'Elderly home care kit', nameUr: 'بزرگوں کی گھریلو نگہداشت کٹ', forWhom: 'Parents and grandparents living at home', items: ['bp-monitor', 'glucometer', 'pulse-oximeter', 'thermometer', 'pill-organizer', 'walker', 'shower-chair'] },
  { id: 'diabetes-care', name: 'Diabetes care kit', nameUr: 'شوگر کیئر کٹ', forWhom: 'Anyone with diabetes', items: ['glucometer', 'insulin-cooler', 'weighing-scale', 'pill-organizer', 'bp-monitor'] },
  { id: 'heart-bp-care', name: 'Heart & BP care kit', nameUr: 'دل و بلڈ پریشر کٹ', forWhom: 'High blood pressure and heart patients', items: ['bp-monitor', 'pulse-oximeter', 'weighing-scale', 'pill-organizer'] },
  { id: 'breathing-care', name: 'Breathing care kit', nameUr: 'سانس کی دیکھ بھال کٹ', forWhom: 'Asthma, COPD and chest infections', items: ['nebulizer', 'spacer', 'pulse-oximeter', 'steam-inhaler', 'thermometer'] },
  { id: 'mother-baby', name: 'Mother & baby kit', nameUr: 'ماں اور بچے کی کٹ', forWhom: 'Newborns and young babies', items: ['thermometer', 'baby-scale', 'nasal-aspirator', 'first-aid-box'] },
  { id: 'post-surgery', name: 'After-surgery & wound kit', nameUr: 'آپریشن کے بعد کی کٹ', forWhom: 'Recovery at home after an operation', items: ['dressing-kit', 'gloves-sanitizer', 'thermometer', 'walker', 'wheelchair'] },
  { id: 'bedridden-care', name: 'Bedridden patient kit', nameUr: 'بستر پر مریض کی کٹ', forWhom: 'Patients who stay in bed most of the day', items: ['air-mattress', 'underpads', 'gloves-sanitizer', 'dressing-kit', 'pulse-oximeter', 'wheelchair'] },
  { id: 'first-aid', name: 'Family first-aid kit', nameUr: 'خاندانی فرسٹ ایڈ کٹ', forWhom: 'Every home', items: ['first-aid-box', 'thermometer', 'dressing-kit', 'gloves-sanitizer'] },
];

export const itemById = (id: string) => SHOWCASE_ITEMS.find((i) => i.id === id);

export const SHAFI_FARM_NOTE =
  'Shafi Farm shows items and their use. Buy on ShafiPharm. Medical devices support, and do not replace, your doctor’s advice.';
