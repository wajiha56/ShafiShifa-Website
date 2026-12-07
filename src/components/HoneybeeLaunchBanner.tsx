import React from 'react';
import { Lock, ShieldCheck, Sparkles } from 'lucide-react';
import type { HoneybeeStatus } from '../honeybee/protocol';
import { honeybeeOnboardingUrl } from '../config';

const MODE_UR = { locked: 'بند', 'soft-launch': 'ابتدائی آغاز', live: 'جاری' } as const;

const COPY = {
  locked: {
    en: 'Pre-launch edition. Doctor profiles land here only after secure credentialing on Honeybee Code Studio. Doctors shown below are samples.',
    ur: 'پری لانچ ایڈیشن۔ ڈاکٹرز کے پروفائل صرف ہنی بی کوڈ اسٹوڈیو پر محفوظ تصدیق کے بعد یہاں شائع ہوں گے۔ نیچے دکھائے گئے ڈاکٹرز نمونہ ہیں۔',
  },
  'soft-launch': {
    en: 'Soft launch. Profiles marked "Honeybee Verified" are credentialed; sample profiles remain labelled.',
    ur: 'سافٹ لانچ۔ "ہنی بی تصدیق شدہ" پروفائل مستند ہیں؛ نمونہ پروفائل واضح طور پر نشان زدہ ہیں۔',
  },
  live: {
    en: 'Official launch. Every bookable doctor has been credentialed by Honeybee Code Studio.',
    ur: 'باضابطہ آغاز۔ ہر قابلِ بکنگ ڈاکٹر کی تصدیق ہنی بی کوڈ اسٹوڈیو نے کی ہے۔',
  },
} as const;

export const HoneybeeLaunchBanner: React.FC<{ status: HoneybeeStatus; lang: 'en' | 'ur' }> = ({ status, lang }) => {
  const Icon = status.mode === 'locked' ? Lock : status.mode === 'live' ? ShieldCheck : Sparkles;
  const onboarding = honeybeeOnboardingUrl();
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-700/35 bg-[#FAF7F0] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <Icon className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0 space-y-1">
          {lang === 'ur' ? (
            <div className="font-urdu text-xs font-bold text-amber-900" dir="rtl">
              ہنی بی لاک · {MODE_UR[status.mode]}
              {status.certifiedCount > 0 ? ` · ${status.certifiedCount} مستند` : ''}
            </div>
          ) : (
            <div className="text-[11px] font-courier uppercase tracking-wider font-bold text-amber-900">
              Honeybee Lock · {status.mode.replace('-', ' ')}
              {status.certifiedCount > 0 ? ` · ${status.certifiedCount} certified` : ''}
            </div>
          )}
          <p className={`text-stone-700 ${lang === 'ur' ? 'font-urdu text-sm' : 'text-xs leading-relaxed'}`} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
            {COPY[status.mode][lang]}
          </p>
        </div>
      </div>
      {onboarding && status.mode !== 'live' && (
        <a
          href={onboarding}
          target="_blank"
          rel="noopener"
          className="shrink-0 px-3.5 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 text-center"
        >
          {lang === 'ur' ? 'ڈاکٹر آن بورڈنگ' : 'Doctor onboarding →'}
        </a>
      )}
    </div>
  );
};
