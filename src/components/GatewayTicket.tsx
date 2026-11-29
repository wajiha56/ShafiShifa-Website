import React, { useState } from 'react';
import {
  ArrowRight,
  Pill,
  Activity,
  GitBranch,
  Stethoscope,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

interface HeroCorridorProps {
  lang: 'en' | 'ur';
  onSelectGateway: (gatewayId: string) => void;
  onOpenCivilianPass: () => void;
  onOpenDoctorPass: () => void;
}

interface HealthPillar {
  id: number;
  titleEn: string;
  titleUr: string;
  focus: string;
  gatewayTarget: string;
  color: string;
}

const NINE_PILLARS: HealthPillar[] = [
  { id: 1, titleEn: 'Somatic & Internal Care', titleUr: 'جسمانی و داخلی علاج', focus: 'PMDC adult physicians, cardiology, diabetes, and chronic disease control.', gatewayTarget: 'directory', color: '#14532D' },
  { id: 2, titleEn: 'Maternal & Child Health', titleUr: 'زچہ و بچہ اور اطفال', focus: '24/7 female obstetrics, pediatrics, neonatology, and safe delivery.', gatewayTarget: 'directory', color: '#0F766E' },
  { id: 3, titleEn: 'Surgical & Trauma', titleUr: 'سرجری و ایمرجنسی ٹراما', focus: 'Orthopedics, laparoscopic surgery, neurosurgery, and Rescue 1122 corridors.', gatewayTarget: 'flow', color: '#9A3412' },
  { id: 4, titleEn: 'Mental & Behavioral', titleUr: 'ذہنی و نفسیاتی صحت', focus: 'Compassionate psychiatric consultations, sleep care, and counseling.', gatewayTarget: 'matchmaker', color: '#1E3A8A' },
  { id: 5, titleEn: 'ShafiPharm & Diagnostics', titleUr: 'شافی فارم و لیبارٹریز', focus: '50%-subsidized clinical hardware, DRAP medicines, and flat Rs. 100 delivery.', gatewayTarget: 'shafipharm', color: '#92400E' },
  { id: 6, titleEn: 'Allied Rehabilitation', titleUr: 'فزیوتھراپی و بحالی', focus: '22+ AHPC disciplines including DPT, clinical nutrition, and speech therapy.', gatewayTarget: 'allied', color: '#166534' },
  { id: 7, titleEn: 'Preventive & AQI Shield', titleUr: 'انسدادِ وبا و سموگ تحفظ', focus: 'Dengue fever monitoring, smog AQI respiratory advisories, and immunization.', gatewayTarget: 'matchmaker', color: '#B45309' },
  { id: 8, titleEn: 'Regional UC Network', titleUr: '166 یونین کونسلز نیٹ ورک', focus: '36 Gujranwala city nodes across East, West, North, and neighbor tehsils.', gatewayTarget: 'nodes', color: '#3F6212' },
  { id: 9, titleEn: 'Medical Heritage & Ethics', titleUr: 'طبی ورثہ و دیانتداری', focus: 'Zero quackery, strict PMDC verification, and bilingual Nastaliq Urdu dignity.', gatewayTarget: 'flow', color: '#78350F' },
];

export const GatewayTicket: React.FC<HeroCorridorProps> = ({
  lang,
  onSelectGateway,
  onOpenCivilianPass,
  onOpenDoctorPass,
}) => {
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const activePillar = NINE_PILLARS[activePillarIndex];

  const vipGateways = [
    {
      id: 'shafipharm',
      label: lang === 'ur' ? 'شافی فارم ایکسپریس' : 'ShafiPharm Express',
      meta: '50% Subsidy · Rs. 100 Delivery',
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

  // Geometry for 9-pillar SVG radial wheel
  const cx = 170;
  const cy = 170;
  const rOuter = 148;
  const rInner = 54;

  const polarToCartesian = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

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

      {/* Main Hero: Corridor & Heritage + 9 Pillars of Health Wheel */}
      <div className="rounded-2xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5">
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

          {/* Right Column: Interactive "9 Pillars of Health" Wheel */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-4">
            <div className="text-center">
              <div className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                Interactive Holistic Framework
              </div>
              <h2 className="font-gazette text-xl font-bold text-stone-900">
                9 Pillars of Health
              </h2>
            </div>

            <div className="relative w-full max-w-[340px]">
              <svg
                viewBox="0 0 340 340"
                className="w-full h-auto select-none"
                role="img"
                aria-label="9 Pillars of Health Interactive Wheel"
              >
                {NINE_PILLARS.map((pillar, idx) => {
                  const slice = 360 / NINE_PILLARS.length;
                  const startAngle = idx * slice;
                  const endAngle = startAngle + slice - 2;
                  const midAngle = startAngle + slice / 2;

                  const p1 = polarToCartesian(startAngle, rOuter);
                  const p2 = polarToCartesian(endAngle, rOuter);
                  const p3 = polarToCartesian(endAngle, rInner);
                  const p4 = polarToCartesian(startAngle, rInner);
                  const labelPos = polarToCartesian(midAngle, (rOuter + rInner) / 2);

                  const isActive = idx === activePillarIndex;
                  const pathD = [
                    `M ${p1.x} ${p1.y}`,
                    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y}`,
                    `L ${p3.x} ${p3.y}`,
                    `A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y}`,
                    'Z',
                  ].join(' ');

                  return (
                    <g
                      key={pillar.id}
                      onClick={() => setActivePillarIndex(idx)}
                      className="cursor-pointer transition-opacity"
                    >
                      <path
                        d={pathD}
                        fill={isActive ? pillar.color : '#FAF7F0'}
                        stroke={isActive ? pillar.color : '#D6CEBE'}
                        strokeWidth={isActive ? 2 : 1.25}
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="text-[12px] font-bold font-courier"
                        fill={isActive ? '#FFFFFF' : '#292524'}
                      >
                        {String(pillar.id).padStart(2, '0')}
                      </text>
                    </g>
                  );
                })}

                {/* Center Medallion */}
                <circle cx={cx} cy={cy} r={rInner - 4} fill="#FFFFFF" stroke="#D6CEBE" strokeWidth="1.5" />
                <text
                  x={cx}
                  y={cy - 8}
                  textAnchor="middle"
                  className="text-[11px] font-bold uppercase"
                  fill="#14532D"
                >
                  9 Pillars
                </text>
                <text
                  x={cx}
                  y={cy + 9}
                  textAnchor="middle"
                  className="text-[10px] font-medium"
                  fill="#57534E"
                >
                  of Health
                </text>
              </svg>
            </div>

            {/* Active Pillar Details Box */}
            <div className="w-full rounded-xl border border-stone-200 bg-[#FAF7F0] p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-courier font-bold text-emerald-900">
                  Pillar {String(activePillar.id).padStart(2, '0')} of 09
                </span>
                <button
                  onClick={() => {
                    onSelectGateway(activePillar.gatewayTarget);
                    document.getElementById('gateways')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  Explore Service →
                </button>
              </div>
              <div className="font-gazette font-bold text-base text-stone-900">
                {activePillar.titleEn}
              </div>
              <div className="font-urdu text-sm text-emerald-900" dir="rtl">
                {activePillar.titleUr}
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{activePillar.focus}</p>
            </div>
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
