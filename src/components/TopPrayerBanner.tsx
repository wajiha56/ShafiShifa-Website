import React from 'react';
import { PhoneCall, AlertTriangle } from 'lucide-react';

export const TopPrayerBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  return (
    <div className="sticky top-0 z-50 bg-[#B91C1C] text-white border-b border-red-900/30">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
          <p className="truncate font-medium">
            {lang === 'ur'
              ? 'ایمرجنسی الرٹ: فوری طبی امداد کے لیے ریسکیو 1122 پر کال کریں یا ڈی ایچ کیو سول لائنز گوجرانوالہ تشریف لے جائیں۔'
              : 'Emergency Medical Notice: For cardiac, trauma, or acute distress, call Rescue 1122 or visit DHQ Teaching Hospital Civil Lines, Gujranwala.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden lg:inline font-urdu text-amber-100 text-xs" dir="rtl">
            وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ
          </span>
          <a
            href="tel:1122"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white text-red-800 font-bold hover:bg-amber-50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Rescue 1122</span>
          </a>
        </div>
      </div>
    </div>
  );
};
