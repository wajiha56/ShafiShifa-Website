import React, { useEffect, useRef } from 'react';
import { PhoneCall, Home, Stethoscope, Pill, Landmark } from 'lucide-react';
import type { PageView } from '../lib/pageView';

/** A thin gold line at the top of the page that grows as the reader scrolls. Updates via a CSS variable, no re-render. */
export const ReadingLine: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      ref.current?.style.setProperty('--read', p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={ref} className="reading-line" aria-hidden="true" data-testid="reading-line" />;
};

/**
 * The switch under the first screen: "Find care and book" or "Heritage, Gazette and partners".
 * The other view stays in the page (hidden), so links into it still work.
 */
export const PageSwitch: React.FC<{ lang: 'en' | 'ur'; view: PageView; onChange: (v: PageView) => void }> = ({
  lang,
  view,
  onChange,
}) => {
  const ur = lang === 'ur';
  const options: { id: PageView; icon: typeof Stethoscope; en: string; ur: string; hintEn: string; hintUr: string }[] = [
    { id: 'care', icon: Stethoscope, en: 'Find care and book', ur: 'علاج تلاش کریں اور بک کریں', hintEn: 'Doctors, pharmacy, areas', hintUr: 'ڈاکٹرز، فارمیسی، علاقے' },
    { id: 'heritage', icon: Landmark, en: 'Heritage, Gazette and partners', ur: 'ورثہ، گزٹ اور شراکت دار', hintEn: 'History, the bee, 10 dimensions', hintUr: 'تاریخ، شہد کی مکھی، دس جہتیں' },
  ];
  return (
    <nav
      id="page-switch"
      aria-label={ur ? 'صفحہ کا حصہ چنیں' : 'Choose a part of the page'}
      className="max-w-[1280px] mx-auto px-4 sm:px-8"
      data-no-print
    >
      <div className="ss-switch grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl border shadow-xs" role="group">
        {options.map((o) => {
          const Icon = o.icon;
          const on = view === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.id)}
              className={`ss-switch-btn min-h-14 rounded-xl px-2.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-center gap-2.5 text-center active:scale-[0.98] transition-all ${on ? 'is-on shadow-xs' : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0 hidden sm:block opacity-90" aria-hidden="true" />
              <span className="min-w-0">
                <span className={`block text-xs sm:text-base font-bold leading-snug${ur ? ' font-urdu' : ''}`}>{ur ? o.ur : o.en}</span>
                <span className={`block text-[11px] sm:text-xs opacity-80${ur ? ' font-urdu' : ''}`}>{ur ? o.hintUr : o.hintEn}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

/**
 * Bottom bar on phones: the four places people need most, with Rescue 1122 always one tap away.
 * Never filtered by the era editions (it lives outside them).
 */
export const PhoneBottomBar: React.FC<{
  lang: 'en' | 'ur';
  view: PageView;
  onGo: (target: 'home' | 'doctors' | 'pharmacy' | 'heritage') => void;
}> = ({ lang, view, onGo }) => {
  const ur = lang === 'ur';
  const items = [
    { id: 'home' as const, icon: Home, en: 'Home', ur: 'ہوم' },
    { id: 'doctors' as const, icon: Stethoscope, en: 'Doctors', ur: 'ڈاکٹرز' },
    { id: 'pharmacy' as const, icon: Pill, en: 'Pharmacy', ur: 'فارمیسی' },
    { id: 'heritage' as const, icon: Landmark, en: 'Heritage', ur: 'ورثہ' },
  ];
  return (
    <nav className="ss-bottom-bar lg:hidden fixed inset-x-0 bottom-0 z-40 border-t" aria-label={ur ? 'فون مینو' : 'Phone menu'}>
      <ul className="grid grid-cols-5 max-w-lg mx-auto">
        {items.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => onGo(it.id)}
              aria-current={it.id === 'heritage' && view === 'heritage' ? 'page' : undefined}
              className="w-full min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold active:scale-95 transition-transform"
            >
              <it.icon className="w-5 h-5" aria-hidden="true" />
              <span className={ur ? 'font-urdu leading-tight' : ''}>{ur ? it.ur : it.en}</span>
            </button>
          </li>
        ))}
        <li>
          <a
            href="tel:1122"
            className="rescue-fab w-full min-h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold active:scale-95 transition-transform"
            aria-label={ur ? 'ریسکیو 1122 پر کال کریں' : 'Call Rescue 1122'}
          >
            <PhoneCall className="w-5 h-5" aria-hidden="true" />
            <span className="tabular-nums">1122</span>
          </a>
        </li>
      </ul>
    </nav>
  );
};
