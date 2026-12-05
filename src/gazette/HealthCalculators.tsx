import React, { useState } from 'react';
import { Scale, Droplets, Baby } from 'lucide-react';
import { bmi, bmiBand, waterRange, dueDate, type BmiBand } from './calculators';
import { searchDirectory } from '../lib/pageView';

const BAND: Record<BmiBand, { en: string; ur: string; tone: string }> = {
  under: { en: 'Underweight', ur: 'کم وزن', tone: 'text-amber-900' },
  healthy: { en: 'Healthy range', ur: 'صحت مند حد', tone: 'text-emerald-900' },
  over: { en: 'Overweight (Asian cut-off)', ur: 'زیادہ وزن (ایشیائی حد)', tone: 'text-amber-900' },
  obese: { en: 'Obesity (Asian cut-off)', ur: 'موٹاپا (ایشیائی حد)', tone: 'text-red-900' },
};

/** A calm next step for each band outside the healthy range: what it means, and who to see. Never a diagnosis. */
const BMI_NEXT: Partial<Record<BmiBand, { en: string; ur: string; find: { en: string; ur: string }; query: string }>> = {
  under: {
    en: 'Worth a routine check-up and a chat about diet. Nothing urgent.',
    ur: 'معمول کا معائنہ اور خوراک پر بات کر لیں۔ کوئی جلدی کی بات نہیں۔',
    find: { en: 'Find a general physician', ur: 'جنرل فزیشن تلاش کریں' },
    query: 'General physician',
  },
  over: {
    en: 'Common, and small changes help. A general physician can check blood pressure and sugar.',
    ur: 'یہ عام ہے اور چھوٹی تبدیلیاں مدد کرتی ہیں۔ جنرل فزیشن بلڈ پریشر اور شوگر چیک کر سکتے ہیں۔',
    find: { en: 'Find a general physician', ur: 'جنرل فزیشن تلاش کریں' },
    query: 'General physician',
  },
  obese: {
    en: 'A general physician can check blood pressure, sugar and cholesterol, and plan steps with you.',
    ur: 'جنرل فزیشن بلڈ پریشر، شوگر اور کولیسٹرول چیک کر کے آپ کے ساتھ اگلے قدم طے کر سکتے ہیں۔',
    find: { en: 'Find a general physician', ur: 'جنرل فزیشن تلاش کریں' },
    query: 'General physician',
  },
};

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** The Apothecary's Ledger: BMI, daily water and due date. Runs on the device; nothing is saved or sent. */
export const HealthCalculators: React.FC<{ lang: 'en' | 'ur'; today?: Date }> = ({ lang, today }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [lmp, setLmp] = useState('');
  const w = Number(weight);
  const h = Number(height);
  const b = bmi(w, h);
  const water = waterRange(w);
  const preg = lmp ? dueDate(new Date(`${lmp}T00:00:00`), today ?? new Date()) : null;

  const box = 'rounded-xl border border-stone-300 bg-[#FAF7F0] p-4 space-y-3';
  const field = 'w-full min-h-11 px-3 rounded-lg border border-stone-300 bg-white text-sm text-stone-900';
  const label = `block text-xs font-semibold text-stone-700${uf}`;

  return (
    <section id="calculators" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="calc-title">
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-8 shadow-sm space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {ur ? <span className="font-urdu normal-case tracking-normal">عطار کا رجسٹر</span> : 'The Apothecary’s Ledger'}
          </p>
          <h2 id="calc-title" className={`font-gazette text-2xl sm:text-3xl font-bold text-stone-900${uf}`}>
            {ur ? 'صحت کے آسان حساب' : 'Quick health calculators'}
          </h2>
          <p className={`text-sm text-stone-600${uf}`}>
            {ur ? 'حساب آپ کے فون پر ہی ہوتا ہے، کچھ محفوظ یا بھیجا نہیں جاتا۔' : 'Worked out on your device. Nothing is saved or sent.'}
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className={box}>
            <p className="flex items-center gap-2 font-semibold text-stone-900">
              <Scale className="w-4 h-4" aria-hidden="true" /> <span className={uf}>{ur ? 'بی ایم آئی' : 'BMI'}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className={label}>{ur ? 'وزن (کلو)' : 'Weight (kg)'}</span>
                <input className={field} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className={label}>{ur ? 'قد (سینٹی میٹر)' : 'Height (cm)'}</span>
                <input className={field} inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
              </label>
            </div>
            <p aria-live="polite" className="min-h-6">
              {b !== null && (
                <>
                  <span className="font-courier text-xl font-bold text-stone-900 tabular-nums">{b}</span>{' '}
                  <span className={`text-sm font-semibold ${BAND[bmiBand(b)].tone}${uf}`}>{ur ? BAND[bmiBand(b)].ur : BAND[bmiBand(b)].en}</span>
                </>
              )}
            </p>
            {b !== null && BMI_NEXT[bmiBand(b)] && (
              <div className="space-y-1">
                <p className={`text-sm text-stone-800${uf}`}>{ur ? BMI_NEXT[bmiBand(b)]!.ur : BMI_NEXT[bmiBand(b)]!.en}</p>
                <button
                  type="button"
                  onClick={() => searchDirectory(BMI_NEXT[bmiBand(b)]!.query)}
                  className={`min-h-11 text-sm font-semibold text-emerald-800 underline${uf}`}
                >
                  {ur ? BMI_NEXT[bmiBand(b)]!.find.ur : BMI_NEXT[bmiBand(b)]!.find.en}
                </button>
              </div>
            )}
            <p className={`text-[11px] text-stone-600 leading-relaxed${uf}`}>
              {ur
                ? 'جنوبی ایشیائی لوگوں کے لیے حد: 23 سے زیادہ وزن، 25 سے موٹاپا۔ بچوں اور حاملہ خواتین کے لیے نہیں۔'
                : 'Cut-offs for South Asian adults: overweight from 23, obesity from 25. Not for children or pregnancy.'}
            </p>
            {/* A calm next step instead of a bare number (AUDIT-20) */}
            {b !== null && bmiBand(b) !== 'healthy' && (
              <button type="button" onClick={() => searchDirectory('Internal Medicine')} className={`text-xs font-semibold text-emerald-800 underline${uf}`}>
                {ur ? 'وزن کے بارے میں فزیشن سے بات کریں' : 'Talk to a physician about weight'}
              </button>
            )}
          </div>

          <div className={box}>
            <p className="flex items-center gap-2 font-semibold text-stone-900">
              <Droplets className="w-4 h-4" aria-hidden="true" /> <span className={uf}>{ur ? 'روزانہ پانی' : 'Daily water'}</span>
            </p>
            <label className="space-y-1 block">
              <span className={label}>{ur ? 'وزن (کلو)' : 'Weight (kg)'}</span>
              <input className={field} inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </label>
            <p aria-live="polite" className="min-h-6 font-courier text-xl font-bold text-stone-900 tabular-nums">
              {water && `${water[0]}–${water[1]} L`}
            </p>
            <p className={`text-[11px] text-stone-600 leading-relaxed${uf}`}>
              {ur
                ? 'عام اندازہ؛ گرمی میں زیادہ۔ گردے یا دل کے مریض اپنے ڈاکٹر کی بتائی ہوئی حد پر چلیں۔'
                : 'A general guide; more in the heat. Kidney or heart patients should follow their doctor’s fluid limit instead.'}
            </p>
          </div>

          <div className={box}>
            <p className="flex items-center gap-2 font-semibold text-stone-900">
              <Baby className="w-4 h-4" aria-hidden="true" /> <span className={uf}>{ur ? 'متوقع تاریخِ پیدائش' : 'Due date'}</span>
            </p>
            <label className="space-y-1 block">
              <span className={label}>{ur ? 'آخری ماہواری کا پہلا دن' : 'First day of last period'}</span>
              <input className={field} type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} />
            </label>
            <p aria-live="polite" className="min-h-6 text-sm text-stone-900">
              {lmp && !preg && <span className={uf}>{ur ? 'یہ تاریخ درست نہیں لگتی۔' : 'That date doesn’t look right.'}</span>}
              {preg && (
                <>
                  <span className="font-semibold">{fmt(preg.due)}</span>
                  <span className="block text-xs text-stone-700">
                    {ur ? `تقریباً ${preg.weeks} ہفتے ${preg.days} دن` : `About ${preg.weeks} weeks ${preg.days} days pregnant`}
                  </span>
                </>
              )}
            </p>
            <p className={`text-[11px] text-stone-600 leading-relaxed${uf}`}>
              {ur
                ? 'اندازہ ہے؛ الٹراساؤنڈ سے تصدیق ہوتی ہے۔ حمل میں باقاعدہ معائنہ کروائیں۔'
                : 'An estimate; an ultrasound confirms it. Book regular antenatal check-ups.'}
            </p>
            {preg && (
              <button type="button" onClick={() => searchDirectory('Obstetrics')} className="text-xs font-semibold text-emerald-800 underline">
                {ur ? 'زچگی کی ڈاکٹر تلاش کریں' : 'Find an obstetrician'}
              </button>
            )}
          </div>
        </div>
        <p role="note" className={`text-xs text-stone-600${uf}`}>
          {ur ? 'یہ حساب طبی مشورہ نہیں۔ اپنی صحت کے لیے ڈاکٹر کو دکھائیں۔' : 'These figures are not medical advice. See a doctor about your own health.'}
        </p>
      </div>
    </section>
  );
};
