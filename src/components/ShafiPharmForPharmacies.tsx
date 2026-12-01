import React from 'react';
import { Store, WifiOff, DatabaseZap, Truck } from 'lucide-react';
import { SHAFIPHARM_BASE_URL, SHAFIPHARM_LIVE } from '../config';

/** ShafiPharm for pharmacy owners: registration and free software live on ShafiPharm (website + app). */
const FEATURES = [
  { icon: Store, en: 'Register your pharmacy and use the pharmacy software free', ur: 'اپنی فارمیسی رجسٹر کریں، سافٹ ویئر مفت' },
  { icon: WifiOff, en: 'Works offline; syncs when the internet returns', ur: 'آف لائن بھی کام کرے' },
  { icon: DatabaseZap, en: 'Bring your old records into the app', ur: 'پرانا ڈیٹا ایپ میں منتقل کریں' },
  { icon: Truck, en: 'Join the free doorstep-delivery network (Model Town first, then every UC)', ur: 'مفت ہوم ڈیلیوری نیٹ ورک' },
];

export const ShafiPharmForPharmacies: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => (
  <div className="rounded-xl border border-amber-700/35 bg-[#FFFDF7] p-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="text-xs font-courier uppercase tracking-wider font-bold text-amber-900">Own a pharmacy? · ShafiPharm</div>
      {SHAFIPHARM_LIVE ? (
        <a href={`${SHAFIPHARM_BASE_URL}/?utm_source=shafishifa&utm_medium=pharmacy_register`} target="_blank" rel="noopener" className="px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800">
          {lang === 'ur' ? 'شافی فارم پر رجسٹر کریں' : 'Register on ShafiPharm →'}
        </a>
      ) : (
        <span className="text-xs text-stone-500">ShafiPharm opening soon</span>
      )}
    </div>
    <ul className="grid sm:grid-cols-2 gap-2">
      {FEATURES.map((f) => (
        <li key={f.en} className="flex items-start gap-2 text-xs text-stone-700">
          <f.icon className="w-4 h-4 text-emerald-900 shrink-0 mt-0.5" aria-hidden="true" />
          <span className={lang === 'ur' ? 'font-urdu text-sm' : ''}>{lang === 'ur' ? f.ur : f.en}</span>
        </li>
      ))}
    </ul>
  </div>
);
