/**
 * Urdu (Nastaliq) for the short data strings that sample listings and cards repeat: areas, sample
 * hours, the sample hospital line and PMDC status. Unknown text comes back unchanged.
 */
const UR: Record<string, string> = {
  // areas
  'Civil Lines': 'سول لائنز',
  'Satellite Town': 'سیٹلائٹ ٹاؤن',
  'Model Town': 'ماڈل ٹاؤن',
  Cantt: 'کینٹ',
  'Peoples Colony': 'پیپلز کالونی',
  'Citi Housing': 'سٹی ہاؤسنگ',
  // sample hours and status
  'Mon–Sat · 5:00 PM – 9:00 PM': 'پیر تا ہفتہ · شام 5 سے رات 9 بجے',
  'Mon–Sat · 10:00 AM – 2:00 PM': 'پیر تا ہفتہ · صبح 10 سے دوپہر 2 بجے',
  'Sample listing · Gujranwala': 'نمونہ اندراج · گوجرانوالہ',
  'PMDC pending': 'پی ایم ڈی سی جانچ باقی',
};

export const urduOf = (en: string): string => UR[en] ?? en;

/** The English text, or its Urdu when the page is in Urdu. */
export const say = (lang: 'en' | 'ur', en: string): string => (lang === 'ur' ? urduOf(en) : en);
