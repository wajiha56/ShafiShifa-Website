import React from 'react';
import { Stethoscope, ShieldCheck, ArrowLeft } from 'lucide-react';
import { ShafiPharmForPharmacies } from './ShafiPharmForPharmacies';
import { honeybeeOnboardingUrl } from '../config';

/**
 * "For doctors and clinics": the tools for providers, kept off the patient home page.
 * Doctor onboarding (PMDC pass), Honeybee credentialing and the ShafiPharm pharmacy partner programme.
 */
export const ForDoctorsPage: React.FC<{
  lang: 'en' | 'ur';
  onOpenDoctorPass: () => void;
  onNavigate: (route: string) => void;
}> = ({ lang, onOpenDoctorPass, onNavigate }) => {
  const ur = lang === 'ur';
  const uf = ur ? ' font-urdu' : '';
  const onboarding = honeybeeOnboardingUrl();
  return (
    <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-4 sm:px-8 py-12 space-y-8" dir={ur ? 'rtl' : 'ltr'} aria-labelledby="for-doctors-title">
      <button onClick={() => onNavigate('/')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
        <span className={uf}>{ur ? 'مریضوں کے صفحے پر واپس' : 'Back to the patient page'}</span>
      </button>

      <header className="ss-page-head space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          {ur ? <span className="font-urdu normal-case tracking-normal">ڈاکٹرز اور کلینکس</span> : 'For doctors and clinics'}
        </p>
        <h1 id="for-doctors-title" className={`font-gazette text-3xl sm:text-4xl font-bold text-stone-900${uf}`}>
          {ur ? 'شافی شفا میں شامل ہوں' : 'Join Shafi Shifa'}
        </h1>
        <p className={`text-sm text-stone-600 leading-relaxed max-w-2xl${uf}`}>
          {ur
            ? 'ہر ڈاکٹر کی PMDC رجسٹریشن دستی طور پر چیک ہوتی ہے، پھر ہی وہ مریضوں کو نظر آتا ہے۔'
            : 'Every doctor’s PMDC registration is checked by hand before patients can see or book them.'}
        </p>
      </header>

      <section className="rounded-2xl border border-amber-700/35 bg-[#FAF7F0] p-6 sm:p-7 space-y-4 shadow-sm" aria-labelledby="doctor-pass-title">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
          <Stethoscope className="w-4 h-4" aria-hidden="true" />
          <span>PMDC Clinician Pass</span>
        </div>
        <h2 id="doctor-pass-title" className={`font-gazette text-2xl font-bold text-stone-900${uf}`}>
          {ur ? 'ڈاکٹر پاس / شافی ٹیم میں شامل ہوں' : 'Doctor Pass / Join Shafi Team'}
        </h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Submit your PMDC license for manual verification, join one of 40 clinical departments,
          and apply promo code <strong className="text-amber-900 font-courier">SHAFI50</strong> for 50% onboarding subsidy.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onOpenDoctorPass}
            className="px-5 py-2.5 rounded-lg bg-amber-800 text-white font-semibold text-sm hover:bg-amber-900 transition-colors"
          >
            Apply as PMDC Doctor
          </button>
          {onboarding && (
            <a
              href={onboarding}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm font-semibold text-stone-800 hover:bg-stone-100"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              {ur ? 'ہنی بی تصدیق' : 'Credentialing on Honeybee Code Studio →'}
            </a>
          )}
        </div>
      </section>

      <section aria-label={ur ? 'فارمیسی مالکان' : 'For pharmacy owners'}>
        <ShafiPharmForPharmacies lang={lang} />
      </section>
    </main>
  );
};
