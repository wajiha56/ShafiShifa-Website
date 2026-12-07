import React from 'react';
import { resolveClinicalAliases } from '../data/searchAliases';
import { searchDirectory } from '../lib/pageView';
import { specialtyLabel } from '../roster/specialtyLabels';

/**
 * The AI answer, framed as calm navigation (AUDIT-41): which department the patient's own words point to,
 * who is open now there, and Rescue 1122 first if the words can mean an emergency. The department comes
 * from the site's own everyday-word list, never from the model, so the card is the same every time.
 * Not a diagnosis.
 */
export const AiTriageCard: React.FC<{ query: string; lang: 'en' | 'ur' }> = ({ query, lang }) => {
  const ur = lang === 'ur';
  const { aliases, specialties, urgentRedFlag } = resolveClinicalAliases(query);
  const hubs = [...new Set(aliases.map((a) => a.hub[0]).filter(Boolean))].slice(0, 2);
  const firstSpecialty = specialties[0];
  if (!urgentRedFlag && hubs.length === 0) return null;

  return (
    <div data-testid="ai-triage-card" dir={ur ? 'rtl' : 'ltr'} className="p-4 rounded-xl border border-emerald-800/30 bg-white space-y-3 text-sm">
      {urgentRedFlag && (
        <a href="tel:1122" className="flex min-h-11 items-center justify-center rounded-xl bg-[#B91C1C] px-3 py-2 font-bold text-white">
          {ur ? <span className="font-urdu">یہ ایمرجنسی ہو سکتی ہے: ریسکیو 1122 کال کریں</span> : 'This could be an emergency: call Rescue 1122'}
        </a>
      )}
      {hubs.length > 0 && (
        <>
          <p className="font-semibold text-stone-900">
            {ur ? <span className="font-urdu">مناسب شعبہ</span> : 'Suggested department'}: {hubs.join(' · ')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => searchDirectory(hubs[0])}
              className="min-h-11 rounded-xl border border-stone-300 bg-[#FAF7F0] px-3 py-2 font-semibold text-stone-900">
              {ur ? <span className="font-urdu">ڈاکٹر دیکھیں</span> : 'See doctors'}
            </button>
            {firstSpecialty && (
              <a href={`/live-gujranwala?specialty=${encodeURIComponent(firstSpecialty)}`}
                className="flex min-h-11 items-center rounded-xl border border-emerald-800/40 bg-emerald-50 px-3 py-2 font-semibold text-emerald-900">
                {ur ? <span className="font-urdu">ابھی کون بیٹھا ہے: {specialtyLabel(firstSpecialty, 'ur')}</span> : `Who is open now: ${specialtyLabel(firstSpecialty, 'en')}`}
              </a>
            )}
          </div>
        </>
      )}
      <p className="text-xs text-stone-600">
        {ur ? <span className="font-urdu">یہ صرف رہنمائی ہے، تشخیص نہیں۔ ڈاکٹر ہی معائنہ کر کے بتا سکتا ہے۔</span> : 'Guidance only, not a diagnosis. A doctor needs to see you to say what it is.'}
      </p>
    </div>
  );
};
