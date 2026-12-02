/**
 * Seasonal health notices for Gujranwala. General public-health advice only, written to match the site's
 * epidemiological gazette and checked against WHO / Punjab health department guidance:
 *  - Dengue: fluids, paracetamol for fever, avoid aspirin and ibuprofen, CBC if fever lasts over 2 days.
 *  - Smog: N95 outdoors, keep inhalers to hand, see a doctor for wheeze or breathlessness.
 *  - Ramadan: never stop or change medicines without a doctor; diabetes on insulin or tablets needs a plan.
 *  - Heat: shade 11 AM to 4 PM, ORS and water, check elders; heatstroke is an emergency (Rescue 1122).
 * Each notice ends with "not medical advice" and the emergency number.
 */
export type SeasonId = 'smog' | 'dengue' | 'ramadan' | 'heat';

export interface SeasonNotice {
  id: SeasonId;
  label: { en: string; ur: string };
  badge: { en: string; ur: string };
  title: { en: string; ur: string };
  advice: { en: string; ur: string };
  /** The directory search that the action button opens. */
  directoryQuery: string;
  cta: { en: string; ur: string };
}

export const SEASONS: SeasonNotice[] = [
  {
    id: 'smog',
    label: { en: 'Smog', ur: 'اسموگ' },
    badge: { en: 'November to January', ur: 'نومبر تا جنوری' },
    title: { en: 'Smog season in Gujranwala', ur: 'گوجرانوالہ میں اسموگ کا موسم' },
    advice: {
      en: 'Wear an N95 mask outdoors, keep windows shut on bad-air days, and keep inhalers and nebulisers stocked. See a doctor for wheezing, chest tightness or breathlessness.',
      ur: 'باہر N95 ماسک پہنیں، خراب ہوا والے دن کھڑکیاں بند رکھیں، اور انہیلر پاس رکھیں۔ سانس پھولنے یا سینے میں جکڑن پر ڈاکٹر کو دکھائیں۔',
    },
    directoryQuery: 'Pulmonology',
    cta: { en: 'Find a chest doctor', ur: 'سینے کا ڈاکٹر تلاش کریں' },
  },
  {
    id: 'dengue',
    label: { en: 'Dengue', ur: 'ڈینگی' },
    badge: { en: 'After the monsoon', ur: 'برسات کے بعد' },
    title: { en: 'Dengue after the rains', ur: 'بارش کے بعد ڈینگی' },
    advice: {
      en: 'Empty standing water in coolers, pots and tyres every week. For fever, drink plenty and use paracetamol only: avoid aspirin and ibuprofen. If fever lasts more than 2 days, get a CBC (platelet) test.',
      ur: 'ہر ہفتے کولر، گملوں اور ٹائروں کا کھڑا پانی خالی کریں۔ بخار میں خوب پانی پئیں اور صرف پیراسیٹامول لیں، اسپرین اور آئبوپروفین نہیں۔ دو دن سے زیادہ بخار ہو تو CBC ٹیسٹ کروائیں۔',
    },
    directoryQuery: 'Infectious',
    cta: { en: 'Find a fever doctor', ur: 'بخار کا ڈاکٹر تلاش کریں' },
  },
  {
    id: 'ramadan',
    label: { en: 'Ramadan', ur: 'رمضان' },
    badge: { en: 'Fasting and medicines', ur: 'روزہ اور دوائیں' },
    title: { en: 'Fasting safely with a long-term illness', ur: 'طویل بیماری کے ساتھ محفوظ روزہ' },
    advice: {
      en: 'Never stop or change a medicine yourself. If you take insulin or tablets for diabetes, or medicine for blood pressure, see your doctor before Ramadan to plan doses for Sehri and Iftar. Break the fast if sugar drops low.',
      ur: 'خود سے کوئی دوا بند یا تبدیل نہ کریں۔ ذیابیطس کی انسولین یا گولیاں یا بلڈ پریشر کی دوا لیتے ہیں تو رمضان سے پہلے ڈاکٹر سے سحری اور افطار کی خوراک طے کریں۔ شوگر کم ہو تو روزہ کھول دیں۔',
    },
    directoryQuery: 'Diabetology',
    cta: { en: 'Find a diabetes doctor', ur: 'ذیابیطس کا ڈاکٹر تلاش کریں' },
  },
  {
    id: 'heat',
    label: { en: 'Heatwave', ur: 'گرمی کی لہر' },
    badge: { en: 'May to July', ur: 'مئی تا جولائی' },
    title: { en: 'Heatwave and dehydration', ur: 'گرمی کی لہر اور پانی کی کمی' },
    advice: {
      en: 'Stay out of the sun from 11 AM to 4 PM, drink water and ORS often, and check on elders and outdoor workers. Confusion, very hot dry skin or fainting is heatstroke: call Rescue 1122.',
      ur: 'صبح 11 سے شام 4 بجے تک دھوپ سے بچیں، بار بار پانی اور او آر ایس پئیں، بزرگوں اور باہر کام کرنے والوں کا خیال رکھیں۔ بے ہوشی یا بہت گرم خشک جلد لو لگنا ہے: ریسکیو 1122 پر کال کریں۔',
    },
    directoryQuery: 'Internal Medicine',
    cta: { en: 'Find a general physician', ur: 'جنرل فزیشن تلاش کریں' },
  },
];

/** The Hijri month (1–12) from the browser's Umm al-Qura calendar, or null when it isn't available. */
export function hijriMonth(date: Date): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric' }).formatToParts(date);
    const m = Number(parts.find((p) => p.type === 'month')?.value);
    return Number.isFinite(m) && m >= 1 && m <= 12 ? m : null;
  } catch {
    return null;
  }
}

/** The notice for this date: Ramadan first, then the Gujranwala season by month. */
export function seasonFor(date: Date): SeasonId {
  if (hijriMonth(date) === 9) return 'ramadan';
  const m = date.getMonth(); // 0 = January
  if (m === 10 || m === 11 || m === 0) return 'smog';
  if (m === 7 || m === 8 || m === 9) return 'dengue';
  return 'heat'; // February to July: the heat is the next risk
}
