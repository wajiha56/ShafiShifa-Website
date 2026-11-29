import React, { useEffect, useState } from 'react';
import { PhoneCall, AlertTriangle, X } from 'lucide-react';

const DISMISS_KEY = 'ss_emergency_banner_dismissed';

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

/** Rescue 1122 emergency notice. Dismissal lasts for this browser session only. */
export const EmergencyBanner: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const [hidden, setHidden] = useState<boolean>(wasDismissed);

  // The sidebar and mobile bar sit below the banner; tell them its height (0 when dismissed).
  useEffect(() => {
    document.documentElement.style.setProperty('--banner-h', hidden ? '0px' : '2.5rem');
  }, [hidden]);

  if (hidden) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* storage unavailable: hide for this render only */
    }
    setHidden(true);
  };

  return (
    <div
      role="region"
      aria-label="Medical Emergency Notice"
      className="sticky top-0 z-50 bg-[#B91C1C] text-white border-b border-red-900/30"
    >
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
          <button
            type="button"
            onClick={dismiss}
            className="p-1 rounded hover:bg-red-800 transition-colors"
            title={lang === 'ur' ? 'بند کریں' : 'Dismiss emergency notice'}
            aria-label="Dismiss emergency notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/** @deprecated old name kept so existing imports keep working. Use EmergencyBanner. */
export const TopPrayerBanner = EmergencyBanner;
