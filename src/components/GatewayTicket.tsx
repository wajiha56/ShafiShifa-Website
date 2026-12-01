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
import { NineDimensionsHoneycomb } from './NineDimensionsHoneycomb';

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

  const vipGateways = [
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Free Delivery (Model Town first)',
      icon: Pill,
    },
    {
      id: 'allied',
      label: lang === 'ur' ? 'الائیڈ ہیلتھ سائنسز' : 'Allied Health Sciences',
      meta: '22 Clinical Disciplines',
      icon: Activity,
    },
    {
      id: 'flow',
      label: lang === 'ur' ? '6 مراحل ہسپتال فلو' : '6-Stage Hospital Flow',
      meta: 'Intake → Day 14 Recovery',
      icon: GitBranch,
    },
    {
      id: 'matchmaker',
      label: lang === 'ur' ? 'اے آئی فیلڈ میچ میکر' : 'AI Field Matchmaker',
      meta: '3-Step Clinical Triage',
      icon: Stethoscope,
    },
  ];

  return (
    <section id="hero-corridor" className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
      {/* Broadsheet Masthead Strip */}
      <div className="border-b border-stone-300 pb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
        <div className="flex items-center gap-2 font-medium tracking-wide uppercase">
          <span>Shafi Shifa Medical Gazette</span>
          <span aria-hidden="true">·</span>
          <span>Gujranwala Division</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">166 Union Councils</span>
        </div>
        <div className="flex items-center gap-3 font-courier text-stone-700">
          <span>PMDC &amp; PHC Aligned</span>
          <span aria-hidden="true">·</span>
          <span>Honeybee Code Studio</span>
        </div>
      </div>

      {/* Main Hero: Corridor & Heritage + 9 Dimensions of Health honeycomb */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 xl:grid-cols-12 items-center">
          {/* Left Editorial Column */}
          <div className="xl:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
              Regional Medical Heritage &amp; Clinical Directory
            </p>

            <h1 className="font-gazette text-3xl sm:text-5xl font-bold text-stone-900 leading-tight text-balance">
              {lang === 'ur' ? (
                <span className="font-urdu block text-stone-900" dir="rtl">
                  گوجرانوالہ ڈویژنل ہیلتھ کیئر کوریڈور اور طبی ورثہ
                </span>
              ) : (
                'Gujranwala Divisional Healthcare Corridor & Medical Heritage'
              )}
            </h1>

            <p className="text-base text-stone-600 leading-relaxed max-w-2xl">
              {lang === 'ur'
                ? 'گوجرانوالہ کے 40 کلینیکل شعبہ جات، 240 تصدیق شدہ ڈاکٹرز، 36 سٹی نوڈز اور شفا فارم کی مستند خدمات کا جامع طبی گزٹ۔'
                : 'Connecting families across Gujranwala, Wazirabad, Kamoke, Daska, and 166 Union Councils with PMDC-verified specialists, transparent consultation fees, and 50%-subsidized diagnostics.'}
            </p>

            {/* Operational Metrics Row */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-stone-200 text-stone-900">
              <div>
                <div className="font-gazette text-2xl font-bold text-emerald-900 tabular-nums">40</div>
                <div className="text-xs text-stone-600">Clinical Departments</div>
              </div>
              <div>
                <div className="font-gazette text-2xl font-bold text-emerald-900 tabular-nums">240</div>
                <div className="text-xs text-stone-600">Featured Consultants</div>
              </div>
              <div>
                <div className="font-gazette text-2xl font-bold text-amber-800 tabular-nums">36</div>
                <div className="text-xs text-stone-600">City &amp; UC Nodes</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#departments"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-900 text-white font-semibold text-sm hover:bg-emerald-800 transition-colors"
              >
                <span>{lang === 'ur' ? 'تصدیق شدہ ڈاکٹرز دیکھیں' : 'Browse Verified Doctors'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={onOpenCivilianPass}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-stone-300 bg-[#FAF7F0] text-stone-900 font-semibold text-sm hover:bg-stone-200/70 transition-colors"
              >
                <UserPlus className="w-4 h-4 text-emerald-800" />
                <span>{lang === 'ur' ? 'شہری ہیلتھ پاس' : 'Civilian Patient Pass'}</span>
              </button>
              <button
                onClick={onOpenDoctorPass}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-amber-700/30 bg-amber-50 text-amber-950 font-semibold text-sm hover:bg-amber-100 transition-colors"
              >
                <span>Join as PMDC Doctor</span>
              </button>
            </div>
          </div>

          {/* Right Column: 9 Dimensions of Health honeycomb (classic 9 Pillars kept behind a toggle) */}
          <div className="xl:col-span-5 flex justify-center">
            <NineDimensionsHoneycomb
              lang={lang}
              onExplore={(target) => {
                onSelectGateway(target);
                document.getElementById('gateways')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </div>
        </div>
      </div>

      {/* "Gate of Gujranwala" VIP Gateway Bar */}
      <div className="rounded-2xl border border-amber-700/35 bg-gradient-to-r from-[#FFFDF7] via-[#FAF3E3] to-[#FFFDF7] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-700/25 text-amber-900">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-courier uppercase tracking-wider text-amber-900 font-bold">
                VIP Gateway · SS-GRW-2026
              </div>
              <h2 className="font-gazette text-lg font-bold text-stone-900">
                Gate of Gujranwala
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 flex-1">
            {vipGateways.map((gw) => {
              const Icon = gw.icon;
              return (
                <button
                  key={gw.id}
                  onClick={() => {
                    onSelectGateway(gw.id);
                    document.getElementById('gateways')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white hover:border-emerald-800 hover:bg-emerald-50/40 text-left transition-colors"
                >
                  <Icon className="w-4 h-4 text-emerald-800 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-stone-900 truncate">{gw.label}</div>
                    <div className="text-[11px] text-stone-500 truncate">{gw.meta}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
