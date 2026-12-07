import React, { useState } from 'react';
import { XCircle, CheckCircle2 } from 'lucide-react';

/**
 * Old sayings and today's evidence. Each item was checked against WHO and NHS public guidance (Dec 2026).
 * The honey rule matches the Sign of the Bee section: never for babies under 12 months.
 */
export const REMEDIES = [
  {
    claimEn: 'Put butter, oil or toothpaste on a fresh burn.',
    claimUr: 'تازہ جلے پر مکھن، تیل یا ٹوتھ پیسٹ لگائیں۔',
    verdictEn: 'No. It holds the heat in and can cause infection.',
    verdictUr: 'نہیں۔ اس سے گرمی اندر رہتی ہے اور انفیکشن ہو سکتا ہے۔',
    doEn: 'Cool the burn under cool running water for 20 minutes (not ice), take off rings, and cover loosely with cling film or a clean cloth. Burns on the face, hands or a child, or larger than the palm, need a doctor.',
    doUr: 'جلی جگہ کو 20 منٹ تک بہتے ٹھنڈے پانی سے ٹھنڈا کریں (برف نہیں)، انگوٹھی اتار دیں، اور صاف کپڑے سے ڈھیلا ڈھانپیں۔ چہرے، ہاتھ یا بچے کا جلنا، یا ہتھیلی سے بڑا زخم ہو تو ڈاکٹر کو دکھائیں۔',
  },
  {
    claimEn: 'Give a newborn honey or ghutti as a first taste.',
    claimUr: 'نومولود کو پہلی گھٹی میں شہد دیں۔',
    verdictEn: 'No. Honey can cause infant botulism.',
    verdictUr: 'نہیں۔ شہد سے بچوں میں بوٹولزم ہو سکتا ہے۔',
    doEn: 'Never give honey to a baby under 12 months. Breast milk alone is the best first food for the first six months.',
    doUr: 'ایک سال سے کم عمر بچے کو شہد ہرگز نہ دیں۔ پہلے چھ مہینے صرف ماں کا دودھ بہترین غذا ہے۔',
  },
  {
    claimEn: 'Antibiotics cure flu, colds and smog cough.',
    claimUr: 'اینٹی بائیوٹک فلو، زکام اور اسموگ کی کھانسی ٹھیک کرتی ہے۔',
    verdictEn: 'No. These are viruses or irritation; antibiotics only kill bacteria.',
    verdictUr: 'نہیں۔ یہ وائرس یا جلن ہے؛ اینٹی بائیوٹک صرف بیکٹیریا پر اثر کرتی ہے۔',
    doEn: 'Rest, fluids and paracetamol for fever. Taking antibiotics you don’t need breeds resistant germs, like XDR typhoid. See a doctor for breathlessness or fever over 3 days.',
    doUr: 'آرام، پانی اور بخار کے لیے پیراسیٹامول۔ بے وجہ اینٹی بائیوٹک سے ڈھیٹ جراثیم بنتے ہیں، جیسے XDR ٹائیفائیڈ۔ سانس پھولے یا تین دن سے زیادہ بخار ہو تو ڈاکٹر کو دکھائیں۔',
  },
  {
    claimEn: 'Papaya-leaf juice cures dengue.',
    claimUr: 'پپیتے کے پتوں کا رس ڈینگی کا علاج ہے۔',
    verdictEn: 'Not a cure. Small studies hint it may help platelets; the evidence is weak.',
    verdictUr: 'علاج نہیں۔ چند چھوٹی تحقیقات میں پلیٹ لیٹس پر اثر کا اشارہ ہے، مگر ثبوت کمزور ہے۔',
    doEn: 'Drink plenty, use paracetamol only (no aspirin or ibuprofen), and get a CBC. Bleeding, repeated vomiting, belly pain or drowsiness means hospital now.',
    doUr: 'خوب پانی پئیں، صرف پیراسیٹامول لیں (اسپرین یا آئبوپروفین نہیں)، اور CBC کروائیں۔ خون آنا، بار بار قے، پیٹ درد یا غنودگی ہو تو فوراً ہسپتال جائیں۔',
  },
  {
    claimEn: 'Stop giving water and food to a child with diarrhoea.',
    claimUr: 'دست میں بچے کو پانی اور کھانا بند کر دیں۔',
    verdictEn: 'No. That makes dehydration worse.',
    verdictUr: 'نہیں۔ اس سے پانی کی کمی بڑھتی ہے۔',
    doEn: 'Give ORS after every loose stool, keep breastfeeding and feeding, and ask about zinc for 10 to 14 days. Blood in the stool, no urine or a very sleepy child needs a doctor.',
    doUr: 'ہر پتلے پاخانے کے بعد او آر ایس دیں، دودھ اور کھانا جاری رکھیں، اور 10 سے 14 دن زنک کے بارے میں پوچھیں۔ پاخانے میں خون، پیشاب نہ آنا یا بہت سست بچہ ہو تو ڈاکٹر کو دکھائیں۔',
  },
];

export const RemediesColumn: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const [i, setI] = useState(0);
  const r = REMEDIES[i];
  return (
    <section id="old-and-new" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="old-new-title">
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-8 shadow-sm space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {ur ? <span className="font-urdu normal-case tracking-normal">گزٹ کا کالم</span> : 'Gazette column'}
          </p>
          <h2 id="old-new-title" className={`font-gazette text-2xl sm:text-3xl font-bold text-stone-900${uf}`}>
            {ur ? 'پرانی باتیں، آج کا ثبوت' : 'Old sayings, today’s evidence'}
          </h2>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={ur ? 'باتیں' : 'Sayings'}>
          {REMEDIES.map((x, k) => (
            <button
              key={x.claimEn}
              type="button"
              role="tab"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className={`shrink-0 min-h-11 px-3 border text-xs font-semibold ${k === i ? 'bg-stone-900 text-white border-stone-900' : 'bg-white text-stone-700 border-stone-300'}`}
            >
              {ur ? `نمبر ${k + 1}` : `No. ${k + 1}`}
            </button>
          ))}
        </div>
        <div className="border border-stone-300 bg-[#FAF7F0] p-4 sm:p-5 space-y-3" role="tabpanel">
          <p className={`flex items-start gap-2 text-base font-semibold text-red-900${uf}`}>
            <XCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>“{ur ? r.claimUr : r.claimEn}”</span>
          </p>
          <p className={`text-sm font-semibold text-stone-800 border-t border-stone-300 pt-2${uf}`}>{ur ? r.verdictUr : r.verdictEn}</p>
          <p className={`flex items-start gap-2 text-sm text-stone-800 leading-relaxed${uf}`}>
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-800" aria-hidden="true" />
            <span>{ur ? r.doUr : r.doEn}</span>
          </p>
        </div>
        <p role="note" className={`text-xs text-stone-600${uf}`}>
          {ur
            ? 'یہ عام معلومات ہیں، طبی مشورہ نہیں۔ اپنی صحت کے لیے ڈاکٹر کو دکھائیں۔ ہنگامی صورت میں ریسکیو 1122۔'
            : 'General information, not medical advice. See a doctor about your own health. In an emergency call Rescue 1122.'}
        </p>
      </div>
    </section>
  );
};
