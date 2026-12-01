import React from 'react';
import { Landmark, Scroll, Trophy } from 'lucide-react';

interface HeritageProps {
  lang: 'en' | 'ur';
}

/**
 * Gujranwala medical and wrestling heritage, written only from sourced facts.
 * Sources: Gazetteer of the Gujranwala District (1893-94); Punjab District Gazetteer, Gujranwala (1935); Dawn (2012, 2022);
 * GINUM (PAEC); Wikipedia (The Great Gama, Muhammad Inam).
 */
export const HERITAGE_TIMELINE = [
  {
    year: '1854',
    en: "Gujranwala's first government dispensary opens near the railway station, with 10 beds for men and 8 for women.",
    ur: 'گوجرانوالہ کی پہلی سرکاری ڈسپنسری ریلوے اسٹیشن کے قریب کھلی، جس میں مردوں کے لیے 10 اور خواتین کے لیے 8 بستر تھے۔',
  },
  {
    year: '1863',
    en: 'American Mission opens work in Gujranwala; Scotch Mission starts in Wazirabad.',
    ur: 'امریکن مشن نے گوجرانوالہ میں اور اسکاچ مشن نے وزیر آباد میں کام شروع کیا۔',
  },
  {
    year: '1867',
    en: 'Gujranwala becomes a municipality.',
    ur: 'گوجرانوالہ میونسپلٹی بنا۔',
  },
  {
    year: '1893',
    en: 'The District Board pays 12 hakims alongside its doctors; twelve dispensaries serve the district by 1894.',
    ur: 'ڈسٹرکٹ بورڈ ڈاکٹروں کے ساتھ 12 حکیموں کو بھی تنخواہ دیتا تھا؛ 1894ء تک ضلع میں بارہ ڈسپنسریاں قائم ہو چکی تھیں۔',
  },
  {
    year: '1932–34',
    en: '926 village hand-pumps and 4,100 house ventilators installed for clean water and fresh air.',
    ur: 'صاف پانی اور تازہ ہوا کے لیے دیہات میں 926 ہینڈ پمپ اور 4,100 روشن دان لگائے گئے۔',
  },
  {
    year: '1934',
    en: "The Women's Hospital, staffed entirely by women, treats 25,334 patients.",
    ur: 'صرف خواتین عملے والے زنانہ ہسپتال میں 25,334 مریضوں کا علاج ہوا۔',
  },
  {
    year: '2010',
    en: 'Gujranwala Medical College and the GINUM cancer hospital are founded.',
    ur: 'گوجرانوالہ میڈیکل کالج اور جنم (GINUM) کینسر ہسپتال قائم ہوئے۔',
  },
  {
    year: '2022',
    en: 'The 502-bed GMC Teaching Hospital opens its OPD.',
    ur: '502 بستروں والے جی ایم سی ٹیچنگ ہسپتال کی او پی ڈی کھل گئی۔',
  },
];

/** Gama's life, corrected against Wikipedia (The Great Gama, rev. 25 Nov 2026). */
export const GAMA_TIMELINE = [
  {
    year: '1878',
    en: 'Born into a Kashmiri family of wrestlers in Amritsar.',
    ur: 'امرتسر کے ایک کشمیری پہلوان گھرانے میں پیدا ہوئے۔',
  },
  {
    year: '1895',
    en: 'At 17, draws with the roughly 7-foot Rahim Bakhsh Sultani Wala of Gujranwala; later wins the rematch.',
    ur: '17 برس کی عمر میں گوجرانوالہ کے تقریباً 7 فٹ قد والے رحیم بخش سلطانی والا سے مقابلہ برابر رہا؛ بعد میں گاما جیت گئے۔',
  },
  {
    year: '1910',
    en: 'In London, pins Benjamin Roller twice; Zbyszko forfeits the rematch and Gama is declared world champion.',
    ur: 'لندن میں بنجمن رولر کو دو بار چت کیا؛ زبیشکو دوبارہ مقابلے پر نہ آئے اور گاما عالمی فاتح قرار پائے۔',
  },
  {
    year: '1947',
    en: 'During the Partition riots, saves hundreds of Hindus from a mob in Lahore.',
    ur: 'تقسیم کے فسادات میں لاہور میں سینکڑوں ہندوؤں کو بلوائیوں سے بچایا۔',
  },
  {
    year: '1960',
    en: 'Dies in Lahore on 23 May, undefeated across more than 52 years.',
    ur: '52 برس سے زیادہ ناقابلِ شکست رہنے کے بعد 23 مئی کو لاہور میں وفات پائی۔',
  },
];

export const MedicalHeritageSection: React.FC<HeritageProps> = ({ lang }) => {
  const ur = lang === 'ur';
  return (
    <section id="heritage" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'}>
      <div className="rounded-2xl border border-stone-300 bg-[#fbf7ee] p-6 sm:p-10 shadow-sm space-y-8">
        <header className="space-y-2 border-b border-stone-300 pb-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
            <Scroll className="w-4 h-4" />
            <span>{ur ? 'گزٹ آرکائیو' : 'From the Gazette Archive'}</span>
          </div>
          <h2 className="font-gazette text-3xl font-bold text-stone-900">
            {ur ? 'گوجرانوالہ کا طبی ورثہ' : "Gujranwala's Medical Heritage"}
          </h2>
          <p className="text-sm text-stone-700 leading-relaxed max-w-3xl">
            {ur
              ? '1935ء میں گوجرانوالہ کے ہسپتال ہر مریض کو مفت دوا دیتے تھے، پھر بھی لوگ بڑی تعداد میں حکیموں کے مطب جاتے تھے۔ شافی شفا دونوں روایتوں کو ساتھ لے کر چلتا ہے۔'
              : "In 1935 Gujranwala's hospitals gave every patient free medicine, and fed the poorest in-patients for free. Yet families still went to the hakeem in large numbers. ShafiShifa carries both traditions forward."}
          </p>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-gazette text-xl font-bold text-stone-900">
              <Landmark className="w-5 h-5 text-emerald-900" />
              {ur ? 'تاریخ کے سنگِ میل' : 'Milestones'}
            </h3>
            <ol className="space-y-3 border-s-2 border-amber-800/40 ps-4">
              {HERITAGE_TIMELINE.map((item) => (
                <li key={item.year} className="text-sm text-stone-700">
                  <span className="font-semibold text-stone-900">{item.year}</span>{' '}
                  {ur ? item.ur : item.en}
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <h3 className="font-gazette text-xl font-bold text-stone-900">
                {ur ? 'مستند حکیم' : 'The Trusted Hakeem'}
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {ur
                  ? 'پرانے ضلعی گزٹ نے ان لوگوں سے خبردار کیا جو "خود کو حکیم یا وید کہہ کر عوام کو دھوکا دیتے ہیں"۔ اچھا حکیم تربیت یافتہ ہوتا تھا۔ ہمیشہ پوچھیں کہ آپ کے معالج نے کہاں سے تعلیم پائی۔'
                  : 'The old District Gazetteer warned of people who "deceive the public by calling themselves Hakims or Vaids." A good hakeem was trained. Always ask where yours trained.'}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="flex items-center gap-2 font-gazette text-xl font-bold text-stone-900">
                <Trophy className="w-5 h-5 text-amber-800" />
                {ur ? 'پہلوانوں کا شہر' : 'City of Wrestlers'}
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {ur
                  ? 'گاما پہلوان نے جسے اپنا سب سے طاقتور حریف کہا، وہ گوجرانوالہ کے رستمِ ہند رحیم بخش سلطانی والا تھے۔ آج بھی انعام بٹ جیسے پہلوان دولتِ مشترکہ کھیلوں میں سونے کے تمغے جیت رہے ہیں۔'
                  : 'Gama called him the strongest opponent he ever faced: Rustam-e-Hind Rahim Bakhsh Sultani Wala of Gujranwala. The city still produces champions, like Commonwealth Games gold medallist Inam Butt (2010, 2018).'}
              </p>
              <ol aria-label={ur ? 'گاما پہلوان' : 'The Great Gama'} className="space-y-2 border-s-2 border-amber-800/40 ps-4 pt-1">
                {GAMA_TIMELINE.map((item) => (
                  <li key={item.year} className="text-sm text-stone-700">
                    <span className="font-semibold text-stone-900">{item.year}</span>{' '}
                    {ur ? item.ur : item.en}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <p className="text-xs text-stone-500">
          {ur
            ? 'ماخذ: گوجرانوالہ ڈسٹرکٹ گزٹیئر (1893-94ء)، پنجاب ڈسٹرکٹ گزٹیئر گوجرانوالہ (1935ء)، ڈان، پاکستان اٹامک انرجی کمیشن۔'
            : 'Sources: Gujranwala District Gazetteer (1893–94); Punjab District Gazetteer, Gujranwala (1935); Dawn; Pakistan Atomic Energy Commission; Wikipedia.'}
        </p>
      </div>
    </section>
  );
};
