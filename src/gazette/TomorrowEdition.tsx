import React from 'react';
import { Stethoscope, UserPlus } from 'lucide-react';

/** The last page: "Tomorrow's edition is yours". One button for patients, one for doctors. */
export const TomorrowEdition: React.FC<{ lang: 'en' | 'ur'; onFindDoctor: () => void; onJoin: () => void }> = ({
  lang,
  onFindDoctor,
  onJoin,
}) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  return (
    <section id="tomorrow" className="max-w-[1280px] mx-auto px-4 sm:px-8" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="tomorrow-title">
      <div className="rounded-2xl bg-stone-900 text-white p-8 sm:p-12 text-center space-y-5 border-4 border-double border-stone-600">
        <p className="text-xs uppercase tracking-widest text-amber-300">{ur ? <span className="font-urdu normal-case tracking-normal">اگلا باب</span> : 'The next chapter'}</p>
        <h2 id="tomorrow-title" className={`font-gazette text-3xl sm:text-5xl font-bold${uf}`}>
          {ur ? 'کل کا ایڈیشن آپ کا ہے' : 'Tomorrow’s edition is yours'}
        </h2>
        <p className={`max-w-2xl mx-auto text-stone-300 leading-relaxed${uf}`}>
          {ur
            ? 'ہر نسل علاج کی کہانی کا اگلا صفحہ لکھتی ہے۔ ڈاکٹر تلاش کریں، یا اپنا کلینک اس کہانی میں شامل کریں۔'
            : 'Every generation writes the next page of care in this city. Find a doctor, or bring your clinic into the story.'}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onFindDoctor}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-lg bg-[#F6F1E7] text-stone-900 font-semibold"
          >
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
            <span className={uf}>{ur ? 'ڈاکٹر تلاش کریں' : 'Find a doctor'}</span>
          </button>
          <button
            type="button"
            onClick={onJoin}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-lg border-2 border-[#F6F1E7] text-white font-semibold"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span className={uf}>{ur ? 'بطور ڈاکٹر شامل ہوں' : 'Join as a doctor'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
