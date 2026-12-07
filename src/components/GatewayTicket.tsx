import React from 'react';
import {
  ArrowRight,
  Pill,
  Activity,
  GitBranch,
  Stethoscope,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { revealSection } from '../lib/pageView';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';

interface HeroCorridorProps {
  lang: 'en' | 'ur';
  onSelectGateway: (gatewayId: string) => void;
  onOpenCivilianPass: () => void;
  onOpenDoctorPass: () => void;
}

export const GatewayTicket: React.FC<HeroCorridorProps> = ({
  lang,
  onSelectGateway,
  onOpenCivilianPass,
  onOpenDoctorPass,
}) => {
  const ur = lang === 'ur';

  const vipGateways = [
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: ur ? '50% رعایت · مفت ترسیل (پہلے ماڈل ٹاؤن)' : '50% Subsidy · Free Delivery (Model Town first)',
      icon: Pill,
    },
    {
      id: 'allied',
      label: lang === 'ur' ? 'الائیڈ ہیلتھ سائنسز' : 'Allied Health Sciences',
      meta: ur ? '22 طبی شعبہ جات' : '22 Clinical Disciplines',
      icon: Activity,
    },
    {
      id: 'flow',
      label: lang === 'ur' ? '6 مراحل ہسپتال فلو' : '6-Stage Hospital Flow',
      meta: ur ? 'اندراج سے 14ویں دن کی صحت یابی تک' : 'Intake → Day 14 Recovery',
      icon: GitBranch,
    },
    {
      id: 'matchmaker',
      label: lang === 'ur' ? 'اے آئی فیلڈ میچ میکر' : 'AI Field Matchmaker',
      meta: ur ? 'ڈاکٹر تک پہنچنے کے 3 مراحل' : '3-Step Clinical Triage',
      icon: Stethoscope,
    },
  ];

  return (
    <section id="hero-corridor" className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
      {/* Broadsheet Masthead Strip */}
      <div className="border-y border-stone-300 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
        <div className={`flex flex-wrap items-center gap-2 font-medium tracking-wide uppercase${ur ? ' font-urdu normal-case tracking-normal' : ''}`}>
          <span className="text-stone-800 font-semibold">{ur ? 'شافی شفا میڈیکل گزٹ' : 'Shafi Shifa Medical Gazette'}</span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>{ur ? 'گوجرانوالہ ڈویژن' : 'Gujranwala Division'}</span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span className="tabular-nums">{ur ? '166 یونین کونسلیں' : '166 Union Councils'}</span>
        </div>
        <div className={`flex items-center gap-2.5 font-courier text-stone-700${ur ? ' font-urdu' : ''}`}>
          <span>{ur ? 'پی ایم ڈی سی اور پی ایچ سی کے مطابق' : 'PMDC & PHC Aligned'}</span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>Honeybee Code Studio</span>
        </div>
      </div>

      {/* Main Hero: Corridor & Heritage. (The 10 Dimensions / Prism & Hive picture moved to
          honeybeecodestudio.com/sign-of-the-bee on 5 Dec 2026.) */}
      <div className="rounded-2xl border border-stone-300 bg-white p-5 sm:p-10 shadow-xs">
        <div className="grid gap-8 xl:gap-10 items-center">
          <div className="space-y-5 max-w-3xl">
            <p className={`text-xs font-semibold text-emerald-800 ${ur ? 'font-urdu' : 'uppercase tracking-widest'}`} dir={ur ? 'rtl' : undefined}>
              {ur ? 'علاقائی طبی ورثہ اور ڈاکٹروں کی ڈائریکٹری' : <>Regional Medical Heritage &amp; Clinical Directory</>}
            </p>

            <h2 className="font-gazette text-3xl sm:text-5xl font-bold text-stone-900 leading-[1.12] tracking-tight text-balance">
              {lang === 'ur' ? (
                <span className="font-urdu block text-stone-900" dir="rtl">
                  گوجرانوالہ ڈویژنل ہیلتھ کیئر کوریڈور اور طبی ورثہ
                </span>
              ) : (
                'Gujranwala Divisional Healthcare Corridor & Medical Heritage'
              )}
            </h2>

            <p className="text-base text-stone-600 leading-relaxed max-w-2xl">
              {lang === 'ur'
                ? `گوجرانوالہ، کاموکی، ڈسکہ اور ${PILOT_ZONE_COUNT} علاقوں کے خاندانوں کو ایسے ڈاکٹروں سے جوڑنا جن کی PMDC رجسٹریشن فہرست میں شامل کرنے سے پہلے جانچی جاتی ہے، واضح فیس کے ساتھ۔`
                : 'Connecting families across Gujranwala, Kamoke, Daska, and 166 Union Councils with doctors who are PMDC-checked before listing, clear consultation fees, and 50%-subsidized diagnostics.'}
            </p>

            {/* Operational Metrics Row */}
            <div className="grid grid-cols-2 divide-x divide-stone-200 rtl:divide-x-reverse py-4 border-y border-stone-200 text-stone-900">
              <div className="pe-4">
                <div className="font-gazette text-2xl sm:text-3xl font-bold text-emerald-900 tabular-nums leading-none">40</div>
                <div className={`mt-1 text-xs font-medium text-stone-600${ur ? ' font-urdu' : ''}`}>{ur ? 'طبی شعبے' : 'Clinical Departments'}</div>
              </div>
              <div className="ps-4 sm:ps-6">
                <div className="font-gazette text-2xl sm:text-3xl font-bold text-amber-800 tabular-nums leading-none">{PILOT_ZONE_COUNT}</div>
                <div className={`mt-1 text-xs font-medium text-stone-600${ur ? ' font-urdu' : ''}`}>{ur ? 'شہری اور یونین کونسل نوڈ' : 'City & UC Nodes'}</div>
              </div>
            </div>

            {/* Primary / Secondary / Tertiary Action Hierarchy */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-1">
              <a
                href="#departments"
                className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 active:scale-[0.98] transition-all shadow-xs"
              >
                <span>{lang === 'ur' ? 'ڈاکٹر تلاش کریں' : 'Find a doctor'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={onOpenCivilianPass}
                className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-stone-300 bg-[#FAF7F0] text-stone-900 font-semibold text-sm hover:bg-stone-200/70 active:scale-[0.98] transition-all"
              >
                <UserPlus className="w-4 h-4 text-emerald-800" />
                <span>{lang === 'ur' ? 'شہری ہیلتھ پاس' : 'Civilian Patient Pass'}</span>
              </button>
              <button
                onClick={onOpenDoctorPass}
                className="min-h-11 inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2.5 rounded-lg text-amber-900 font-semibold text-sm hover:bg-amber-50 hover:underline underline-offset-4 active:scale-[0.98] transition-all"
              >
                <span className={ur ? 'font-urdu' : undefined}>{ur ? 'پی ایم ڈی سی ڈاکٹر کے طور پر شامل ہوں' : 'Join as PMDC Doctor'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* "Gate of Gujranwala" Editorial Gateway Ribbon (hairline-divided, zero nested cards) */}
      <div className="rounded-2xl border border-stone-300 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#FAF7F0] border-b border-stone-200 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            <h2 className={`font-gazette text-base sm:text-lg font-bold text-stone-900${ur ? ' font-urdu' : ''}`}>
              {ur ? 'گوجرانوالہ کا دروازہ' : 'Gate of Gujranwala'}
            </h2>
          </div>
          <div className={`text-[11px] font-courier uppercase tracking-wider text-amber-900 font-bold${ur ? ' font-urdu normal-case tracking-normal' : ''}`}>
            {ur ? 'ترجیحی کیئر پاس · ' : 'Priority Care Pass · '}<span dir="ltr">SS-GRW-2026</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 rtl:divide-x-reverse">
          {vipGateways.map((gw) => {
            const Icon = gw.icon;
            return (
              <button
                key={gw.id}
                onClick={() => {
                  onSelectGateway(gw.id);
                  // Opens the services view and loads the section first (a plain scroll did nothing from Heritage).
                  revealSection('gateways');
                }}
                className="group flex items-start gap-3 p-4 hover:bg-emerald-50/50 text-start transition-colors"
              >
                <Icon className="w-4 h-4 mt-0.5 text-emerald-800 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className={`text-xs font-bold text-stone-900 group-hover:text-emerald-900 transition-colors truncate${ur ? ' font-urdu' : ''}`}>
                    {gw.label}
                  </div>
                  <div className={`mt-0.5 text-[11px] text-stone-600 leading-snug truncate${ur ? ' font-urdu' : ''}`}>
                    {gw.meta}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
