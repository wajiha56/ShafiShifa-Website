import React from 'react';
import {
  Pill,
  Activity,
  GitBranch,
  Stethoscope,
  ShieldCheck,
} from 'lucide-react';
import { revealSection } from '../lib/pageView';
import { PILOT_ZONE_COUNT } from '../data/pilotZones';

interface HeroCorridorProps {
  lang: 'en' | 'ur';
  onSelectGateway: (gatewayId: string) => void;
  /** Kept for callers; the pass buttons now live in the Book Pass section. */
  onOpenCivilianPass?: () => void;
  onOpenDoctorPass?: () => void;
}

export const GatewayTicket: React.FC<HeroCorridorProps> = ({
  lang,
  onSelectGateway,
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
          <span className="tabular-nums">{ur ? `${PILOT_ZONE_COUNT} پائلٹ علاقے` : `${PILOT_ZONE_COUNT} pilot areas`}</span>
        </div>
        <div className={`flex items-center gap-2.5 font-courier text-stone-700${ur ? ' font-urdu' : ''}`}>
          <span>{ur ? 'پی ایم ڈی سی اور پی ایچ سی کے مطابق' : 'PMDC & PHC Aligned'}</span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>Honeybee Code Studio</span>
        </div>
      </div>

      {/* The second hero card (heading, numbers and buttons) was folded into the top hero on 7 Dec 2026:
          the top hero already has the search, Find a doctor and the pilot area count. */}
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
