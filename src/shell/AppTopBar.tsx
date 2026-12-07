import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Globe } from 'lucide-react';
import { ShafiShifaCrest } from '../components/ShafiShifaCrest';
import { ThemeToggle } from '../components/ThemeToggle';
import type { ThemeName } from '../theme/useTheme';
import { normalizeRoute, shouldShowAppShell } from './shellRoutes';

export interface AppTopBarProps {
  route: string;
  lang: 'en' | 'ur';
  onToggleLang: () => void;
  theme: ThemeName;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onBack?: () => void;
  showBackButton?: boolean;
  /** True when the emergency strip sits above this bar (main layout); false on standalone roster routes. */
  belowBanner?: boolean;
}

export const AppTopBar: React.FC<AppTopBarProps> = ({
  route,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  showBackButton,
  belowBanner = true,
}) => {
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastY.current = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        if (window.innerWidth >= 1024) {
          setHiddenOnScroll(false);
          return;
        }
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (delta > 8) setHiddenOnScroll(true);
        else if (delta < 0) setHiddenOnScroll(false);
        lastY.current = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  if (!shouldShowAppShell(route)) return null;
  const displayBackButton = showBackButton ?? normalizeRoute(route) !== '/';

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    onNavigate('/');
  };

  return (
    <header
      data-no-print
      data-testid="app-top-bar"
      className={`sticky z-40 ${
        belowBanner ? 'top-[var(--banner-h,2rem)]' : 'top-0'
      } w-full overflow-x-clip border-b border-[var(--border-hairline)] bg-[color-mix(in_srgb,var(--bg-surface-alt)_96%,transparent)] text-[var(--text-primary)] shadow-[var(--shadow-card)] backdrop-blur-md transition-transform duration-200 motion-reduce:transition-none ${
        hiddenOnScroll ? '-translate-y-full' : ''
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-2 min-[380px]:px-3 sm:px-6 h-14 flex items-center justify-between gap-1.5 min-[380px]:gap-2">
        <div className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2 min-w-0">
          {displayBackButton && (
            <button
              type="button"
              onClick={handleBack}
              data-testid="app-back-button"
              aria-label={lang === 'ur' ? 'پچھلا صفحہ' : 'Back page'}
              title={lang === 'ur' ? 'پچھلا صفحہ' : 'Back page'}
              className="min-h-11 min-w-11 px-2 sm:px-2.5 py-1 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-pill)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span className={`hidden sm:inline ${lang === 'ur' ? 'font-urdu leading-none' : ''}`}>
                {lang === 'ur' ? 'واپس' : 'Back'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-11 inline-flex items-center gap-1.5 min-[380px]:gap-2 min-w-0 text-start active:opacity-75 transition-opacity"
            aria-label="Shafi Shifa Home"
          >
            <ShafiShifaCrest size={26} />
            <span className="flex items-baseline gap-1.5 min-[380px]:gap-2 min-w-0">
              <span className="font-gazette font-bold text-[15px] min-[380px]:text-base tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                Shafi Shifa
              </span>
              <span
                className="font-urdu text-xs min-[380px]:text-sm font-semibold text-[var(--accent-primary)] whitespace-nowrap leading-none"
                lang="ur"
                dir="rtl"
              >
                شافی شفا
              </span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-11 min-w-11 px-2 min-[380px]:px-2.5 py-1 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-pill)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 transition-transform"
            aria-label={lang === 'en' ? 'Switch language to Urdu' : 'Switch language to English'}
            title="Switch English / Urdu"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            {lang === 'en' ? (
              <span className="font-urdu leading-none" lang="ur" dir="rtl">
                اردو
              </span>
            ) : (
              <span>English</span>
            )}
          </button>

          <div className="[&_.theme-toggle]:min-h-11 [&_.theme-toggle]:min-w-11 [&_.theme-toggle]:rounded-[6px] [&_.theme-toggle]:justify-center shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} lang={lang} compact />
          </div>
        </div>
      </div>
    </header>
  );
};
