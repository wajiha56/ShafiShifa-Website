import React from 'react';
import { Stethoscope, ShieldCheck, ArrowLeft, MessageCircle } from 'lucide-react';
import { ShafiPharmForPharmacies } from './ShafiPharmForPharmacies';
import { honeybeeOnboardingUrl, SUPPORT_WHATSAPP } from '../config';

const WHATSAPP_JOIN_LINKS = [
  { keyword: 'JOIN%20DOCTOR', en: 'Join as Doctor on WhatsApp', ur: 'بطور ڈاکٹر واٹس ایپ پر شامل ہوں' },
  { keyword: 'JOIN%20LAB', en: 'Join as Lab on WhatsApp', ur: 'بطور لیبارٹری واٹس ایپ پر شامل ہوں' },
  { keyword: 'JOIN%20PHARMACY', en: 'Join as Pharmacy on WhatsApp', ur: 'بطور فارمیسی واٹس ایپ پر شامل ہوں' },
  { keyword: 'JOIN%20DEVICES', en: 'Join as Device Dealer on WhatsApp', ur: 'بطور طبی آلات ڈیلر واٹس ایپ پر شامل ہوں' },
] as const;

/**
 * "For doctors and clinics": the tools for providers, kept off the patient home page.
 * Doctor onboarding (PMDC pass), WhatsApp provider join links, Honeybee credentialing
 * and the ShafiPharm pharmacy partner programme.
 */
export const ForDoctorsPage: React.FC<{
  lang: 'en' | 'ur';
  onOpenDoctorPass: () => void;
  onNavigate: (route: string) => void;
  supportWhatsApp?: string | null;
}> = ({ lang, onOpenDoctorPass, onNavigate, supportWhatsApp = SUPPORT_WHATSAPP }) => {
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

      <section className="rounded-2xl border border-amber-700/35 bg-[#FFFDF7] p-6 sm:p-7 space-y-4 shadow-sm" aria-labelledby="doctor-pass-title">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
          <Stethoscope className="w-4 h-4" aria-hidden="true" />
          <span>PMDC Clinician Pass</span>
        </div>
        <h2 id="doctor-pass-title" className={`font-gazette text-2xl font-bold text-stone-900${uf}`}>
          {ur ? 'ڈاکٹر پاس / شافی ٹیم میں شامل ہوں' : 'Doctor Pass / Join Shafi Team'}
        </h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Submit your PMDC license for manual check, join one of 40 clinical departments,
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

      {supportWhatsApp && (
        <section
          className="rounded-2xl border border-emerald-700/30 bg-white p-6 sm:p-7 space-y-4 shadow-sm"
          aria-labelledby="whatsapp-join-title"
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-900">
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{ur ? <span className="font-urdu normal-case tracking-normal">واٹس ایپ کے ذریعے اندراج</span> : 'Join on WhatsApp'}</span>
          </div>
          <h2 id="whatsapp-join-title" className={`font-gazette text-2xl font-bold text-stone-900${uf}`}>
            {ur ? 'ڈاکٹر، لیب، فارمیسی یا آلات ڈیلر کے طور پر شامل ہوں' : 'Join as a Doctor, Lab, Pharmacy or Device Dealer'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {WHATSAPP_JOIN_LINKS.map((item) => (
              <a
                key={item.keyword}
                href={`https://wa.me/${supportWhatsApp}?text=${item.keyword}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg border border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold text-sm hover:bg-emerald-100 transition-colors${uf}`}
              >
                {ur ? item.ur : item.en}
              </a>
            ))}
          </div>
        </section>
      )}

      <section aria-label={ur ? 'فارمیسی مالکان' : 'For pharmacy owners'}>
        <ShafiPharmForPharmacies lang={lang} />
      </section>
    </main>
  );
};
