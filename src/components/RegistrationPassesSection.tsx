import React from 'react';
import { UserPlus, Stethoscope, Award, ShieldAlert, Quote, ShieldCheck } from 'lucide-react';

interface PassesProps {
  lang: 'en' | 'ur';
  onOpenCivilianPass: () => void;
  onOpenDoctorPass: () => void;
  onNavigate: (route: string) => void;
  /** Which parts to print here. The home page splits them between its two views. */
  parts?: Array<'passes' | 'info' | 'footer'>;
  /** 'link' swaps the doctor pass for a pointer to the For doctors and clinics page. */
  doctorCard?: 'pass' | 'link';
}

const PRECAUTIONS = [
  {
    title: 'Dengue Vector Alert',
    tag: 'High Priority · Monsoon & Post-Rain',
    detail: 'Eliminate standing water in coolers and rooftops. Seek CBC platelet screening for persistent fever over 48 hours.',
  },
  {
    title: 'Smog & AQI Respiratory Shield',
    tag: 'AQI 280+ Advisory',
    detail: 'Use N95 masks outdoors along GT Road & Industrial Estate; keep pediatric inhalers and nebulizers stocked.',
  },
  {
    title: 'XDR Typhoid & Safe Water',
    tag: 'Public Health Bulletin',
    detail: 'Boil drinking water and avoid unverified street ice. Consult PMDC physicians before starting antibiotics.',
  },
  {
    title: 'Summer Heatwave Protocol',
    tag: 'Preventive Care',
    detail: 'Maintain ORS hydration for elderly and outdoor workers between 11 AM and 4 PM.',
  },
];

const ENDORSEMENTS = [
  {
    name: 'Prof. Dr. Tariq Mahmood (Retd. DHQ)',
    role: 'Senior Medical Advisor',
    quote: 'Shafi Shifa enforces PMDC accountability and eliminates quackery referrals across Gujranwala Union Councils.',
  },
  {
    name: 'Dr. Ayesha Siddiqa Cheema',
    role: 'Consultant Obstetrics & Gynecology',
    quote: '24/7 female specialist visibility ensures safe maternal triage for families in Satellite Town and rural tehsils.',
  },
  {
    name: 'Dr. Waqas Ashfaq Mughal',
    role: 'Lead Architect · Honeybee Code Studio',
    quote: 'Built with strict linguistic dignity in Nastaliq Urdu and English for every citizen of Gujranwala Division.',
  },
];

export const RegistrationPassesSection: React.FC<PassesProps> = ({
  lang,
  onOpenCivilianPass,
  onOpenDoctorPass,
  onNavigate,
  parts = ['passes', 'info', 'footer'],
  doctorCard = 'pass',
}) => {
  const show = (p: 'passes' | 'info' | 'footer') => parts.includes(p);
  return (
    <>
      {/* Registration Passes */}
      {show('passes') && (
      <section id="passes" className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-300 bg-white p-7 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
              <UserPlus className="w-4 h-4" />
              <span>Civilian Health Pass</span>
            </div>
            <h3 className="font-gazette text-2xl font-bold text-stone-900">
              {lang === 'ur' ? 'شہری ہیلتھ پاس رجسٹریشن' : 'Civilian Patient Pass'}
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Fast-track OPD registration, digital health wallet, family member access, and
              ShafiPharm 50% hardware subsidies across Gujranwala.
            </p>
            <button
              onClick={onOpenCivilianPass}
              className="px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 transition-colors"
            >
              Issue Civilian Pass
            </button>
          </div>

          <div className="rounded-2xl border border-amber-700/35 bg-[#FFFDF7] p-7 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900">
              <Stethoscope className="w-4 h-4" />
              <span>PMDC Clinician Pass · Join through Honeybee Code Studio</span>
            </div>
            <h3 className="font-gazette text-2xl font-bold text-stone-900">
              {lang === 'ur' ? 'ڈاکٹر پاس / شافی ٹیم میں شامل ہوں' : 'Doctor Pass / Join Shafi Team'}
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Submit your PMDC license for manual verification, join one of 40 clinical departments,
              and apply promo code <strong className="text-amber-900 font-courier">SHAFI50</strong> for 50% onboarding subsidy.
            </p>
            {doctorCard === 'pass' ? (
              <button
                onClick={onOpenDoctorPass}
                className="px-5 py-2.5 rounded-lg bg-amber-800 text-white font-semibold text-sm hover:bg-amber-900 transition-colors"
              >
                Apply as PMDC Doctor
              </button>
            ) : (
              <button
                onClick={() => onNavigate('/for-doctors')}
                className="px-5 py-2.5 rounded-lg bg-amber-800 text-white font-semibold text-sm hover:bg-amber-900 transition-colors"
              >
                {lang === 'ur' ? 'ڈاکٹرز اور کلینکس کے لیے ←' : 'For doctors and clinics →'}
              </button>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Info & Endorsements */}
      {show('info') && (
      <section id="info-gazette" className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-800">
            <Award className="w-4 h-4" />
            <span>Peer Medical Endorsements</span>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {ENDORSEMENTS.map((end) => (
              <div
                key={end.name}
                className="rounded-xl border border-stone-300 bg-white p-6 space-y-3 shadow-sm"
              >
                <Quote className="w-5 h-5 text-amber-700/60" />
                <p className="text-sm text-stone-700 leading-relaxed">“{end.quote}”</p>
                <div className="pt-2 border-t border-stone-200">
                  <div className="font-semibold text-sm text-stone-900">{end.name}</div>
                  <div className="text-xs text-emerald-800">{end.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Medical Gazette Precautions */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-red-800">
            <ShieldAlert className="w-4 h-4" />
            <span>Gujranwala Epidemiological Gazette</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRECAUTIONS.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-stone-300 bg-white p-5 space-y-2 shadow-sm"
              >
                <div className="text-xs font-medium text-amber-800">{p.tag}</div>
                <h4 className="font-gazette font-bold text-stone-900 text-base">{p.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Editorial Footer */}
      {show('footer') && (
      <footer className="border-t border-stone-300 bg-[#FAF7F0] py-8 mt-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Shafi Shifa Medical Gazette · PMDC &amp; Punjab Healthcare Commission Aligned</span>
            </div>
            <p className="text-xs text-stone-600">
              Powered by Honeybee Code Studio · Gujranwala Division, Punjab, Pakistan
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-stone-700">
            <button onClick={() => onNavigate('/medical-disclaimer')} className="hover:text-emerald-900 hover:underline">
              Medical Disclaimer
            </button>
            <button onClick={() => onNavigate('/privacy-policy')} className="hover:text-emerald-900 hover:underline">
              Privacy Policy
            </button>
            <button onClick={() => onNavigate('/terms')} className="hover:text-emerald-900 hover:underline">
              Terms
            </button>
            <button onClick={() => onNavigate('/contact')} className="hover:text-emerald-900 hover:underline">
              Contact
            </button>
            <button onClick={() => onNavigate('/delete-account')} className="hover:text-red-800 hover:underline">
              Delete Account
            </button>
          </div>
        </div>
      </footer>
      )}
    </>
  );
};
