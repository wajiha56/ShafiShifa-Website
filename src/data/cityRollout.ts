/**
 * Where Shafi Shifa is open, from the files jiya shared on 10 Dec 2026:
 * - Punjab: the 41 districts named in the Punjab Gazette of 6 Oct 2026 (Punjab Local Government Act 2025),
 *   from the union-council file.
 * - Khyber Pakhtunkhwa: the 24 districts in the KP village and neighbourhood council file, whose own source
 *   line reads "LG Dept KP, Annex-D (2015 list; merged districts not included)". Later district splits are
 *   not in that list, so KP names follow the file as it is.
 *
 * Only Gujranwala District is open (the pilot). Wazirabad is its own district now, so it is listed on its
 * own and is "coming soon". No launch dates, orders or counts are given for the other districts on purpose:
 * they open when they open, inshallah.
 */

export type RolloutStatus = 'open' | 'coming-soon';
export type ProvinceId = 'punjab' | 'kp';

export interface RolloutDistrict {
  id: string;
  en: string;
  ur: string;
  status: RolloutStatus;
  province: ProvinceId;
}

export const PROVINCES: ReadonlyArray<{
  id: ProvinceId;
  en: string;
  ur: string;
  sourceEn: string;
  sourceUr: string;
}> = [
  {
    id: 'punjab',
    en: 'Punjab',
    ur: 'پنجاب',
    sourceEn: 'District list: Punjab Gazette, 6 Oct 2026.',
    sourceUr: 'اضلاع کی فہرست: پنجاب گزٹ، 6 اکتوبر 2026۔',
  },
  {
    id: 'kp',
    en: 'Khyber Pakhtunkhwa',
    ur: 'خیبر پختونخوا',
    sourceEn: 'District list: LG Dept KP, Annex-D (2015 list; merged districts not included).',
    sourceUr: 'اضلاع کی فہرست: محکمہ بلدیات خیبر پختونخوا، ضمیمہ ڈی (2015 کی فہرست؛ ضم شدہ اضلاع شامل نہیں)۔',
  },
];

/** The one pilot district. */
export const PILOT_DISTRICT_ID = 'gujranwala';

const KP_NAMES: ReadonlyArray<readonly [string, string]> = [
  ['Abbottabad', 'ایبٹ آباد'],
  ['Bannu', 'بنوں'],
  ['Battagram', 'بٹگرام'],
  ['Buner', 'بونیر'],
  ['Charsadda', 'چارسدہ'],
  ['Chitral', 'چترال'],
  ['Dera Ismail Khan', 'ڈیرہ اسماعیل خان'],
  ['Hangu', 'ہنگو'],
  ['Haripur', 'ہری پور'],
  ['Karak', 'کرک'],
  ['Kohat', 'کوہاٹ'],
  ['Lakki Marwat', 'لکی مروت'],
  ['Lower Dir', 'لوئر دیر'],
  ['Malakand', 'مالاکنڈ'],
  ['Mansehra', 'مانسہرہ'],
  ['Mardan', 'مردان'],
  ['Nowshera', 'نوشہرہ'],
  ['Peshawar', 'پشاور'],
  ['Shangla', 'شانگلہ'],
  ['Swabi', 'صوابی'],
  ['Swat', 'سوات'],
  ['Tank', 'ٹانک'],
  ['Torghar', 'تورغر'],
  ['Upper Dir', 'اپر دیر'],
];

const NAMES: ReadonlyArray<readonly [string, string]> = [
  ['Attock', 'اٹک'],
  ['Bahawalnagar', 'بہاولنگر'],
  ['Bahawalpur', 'بہاولپور'],
  ['Bhakkar', 'بھکر'],
  ['Chakwal', 'چکوال'],
  ['Chiniot', 'چنیوٹ'],
  ['Dera Ghazi Khan', 'ڈیرہ غازی خان'],
  ['Faisalabad', 'فیصل آباد'],
  ['Gujranwala', 'گوجرانوالہ'],
  ['Gujrat', 'گجرات'],
  ['Hafizabad', 'حافظ آباد'],
  ['Jhang', 'جھنگ'],
  ['Jhelum', 'جہلم'],
  ['Kasur', 'قصور'],
  ['Khanewal', 'خانیوال'],
  ['Khushab', 'خوشاب'],
  ['Kot Addu', 'کوٹ ادو'],
  ['Lahore', 'لاہور'],
  ['Layyah', 'لیہ'],
  ['Lodhran', 'لودھراں'],
  ['Mandi Bahauddin', 'منڈی بہاؤالدین'],
  ['Mianwali', 'میانوالی'],
  ['Multan', 'ملتان'],
  ['Murree', 'مری'],
  ['Muzaffargarh', 'مظفرگڑھ'],
  ['Nankana Sahib', 'ننکانہ صاحب'],
  ['Narowal', 'نارووال'],
  ['Okara', 'اوکاڑہ'],
  ['Pakpattan', 'پاکپتن'],
  ['Rahim Yar Khan', 'رحیم یار خان'],
  ['Rajanpur', 'راجن پور'],
  ['Rawalpindi', 'راولپنڈی'],
  ['Sahiwal', 'ساہیوال'],
  ['Sargodha', 'سرگودھا'],
  ['Sheikhupura', 'شیخوپورہ'],
  ['Sialkot', 'سیالکوٹ'],
  ['Talagang', 'تلہ گنگ'],
  ['Taunsa', 'تونسہ'],
  ['Toba Tek Singh', 'ٹوبہ ٹیک سنگھ'],
  ['Vehari', 'وہاڑی'],
  ['Wazirabad', 'وزیر آباد'],
];

const slug = (en: string) => en.toLowerCase().replace(/[^a-z]+/g, '-');

const byPilotThenName = (a: RolloutDistrict, b: RolloutDistrict) =>
  a.status === b.status ? a.en.localeCompare(b.en) : a.status === 'open' ? -1 : 1;

/** Punjab's 41 districts: the pilot first, then the rest in alphabetical order. */
export const PUNJAB_DISTRICTS: RolloutDistrict[] = NAMES.map(([en, ur]): RolloutDistrict => {
  const id = slug(en);
  return {
    id,
    en,
    ur,
    province: 'punjab',
    status: id === PILOT_DISTRICT_ID ? 'open' : 'coming-soon',
  };
}).sort(byPilotThenName);

/** Khyber Pakhtunkhwa's 24 districts from the council file. None is open yet. */
export const KP_DISTRICTS: RolloutDistrict[] = KP_NAMES.map(
  ([en, ur]): RolloutDistrict => ({
    id: `kp-${slug(en)}`,
    en,
    ur,
    province: 'kp',
    status: 'coming-soon',
  }),
).sort(byPilotThenName);

export const ALL_DISTRICTS: RolloutDistrict[] = [...PUNJAB_DISTRICTS, ...KP_DISTRICTS];
export const districtsOf = (p: ProvinceId): RolloutDistrict[] => (p === 'kp' ? KP_DISTRICTS : PUNJAB_DISTRICTS);

export const openDistricts = (): RolloutDistrict[] => ALL_DISTRICTS.filter((d) => d.status === 'open');
export const comingSoonDistricts = (): RolloutDistrict[] => ALL_DISTRICTS.filter((d) => d.status === 'coming-soon');

/** Case-insensitive match on the English or Urdu name. An empty query matches everything. */
export function matchDistricts(query: string, list: RolloutDistrict[] = PUNJAB_DISTRICTS): RolloutDistrict[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((d) => d.en.toLowerCase().includes(q) || d.ur.includes(query.trim()));
}

export const ROLLOUT_COPY = {
  open: { en: 'Open · pilot', ur: 'کھلا ہے · پائلٹ' },
  soon: { en: 'Coming soon, inshallah', ur: 'جلد آ رہا ہے، ان شاء اللہ' },
} as const;
