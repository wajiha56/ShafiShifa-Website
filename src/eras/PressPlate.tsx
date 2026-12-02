import React, { useEffect, useState } from 'react';
import { NEON_SPECTRUM } from '../theme/useTheme';

const KEY = 'ss_press_plate_seen';

/** Show the opening plate once per browser session, never with reduced motion. */
export function shouldShowPressPlate(): boolean {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return false;
  }
}

/**
 * The opening press plate: ink on black, the masthead is rolled on like a fresh print, then the sheet lifts
 * to reveal the 1854 edition. Between them, one white line passes through a hexagonal prism and splits into the
 * seven colours: the brand in one moment. About four seconds; any tap, key or scroll opens the page at once.
 * Decorative only (aria-hidden): the page underneath is complete and reachable the whole time.
 */
export const PressPlate: React.FC<{ lang: 'en' | 'ur'; show: boolean }> = ({ lang, show }) => {
  const [phase, setPhase] = useState<'ink' | 'lift' | 'gone'>(show ? 'ink' : 'gone');

  useEffect(() => {
    if (phase !== 'ink') return;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    const lift = () => setPhase((p) => (p === 'ink' ? 'lift' : p));
    const timer = window.setTimeout(lift, 3800);
    window.addEventListener('keydown', lift, { once: true });
    window.addEventListener('wheel', lift, { once: true, passive: true });
    window.addEventListener('touchmove', lift, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', lift);
      window.removeEventListener('wheel', lift);
      window.removeEventListener('touchmove', lift);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'lift') return;
    const t = window.setTimeout(() => setPhase('gone'), 900);
    return () => window.clearTimeout(t);
  }, [phase]);

  if (phase === 'gone') return null;
  const ur = lang === 'ur';
  return (
    <div
      className={`press-plate is-${phase}`}
      aria-hidden="true"
      onClick={() => setPhase('lift')}
      data-testid="press-plate"
    >
      <div className="press-plate-inner" dir={ur ? 'rtl' : 'ltr'}>
        <p className="press-plate-kicker">{ur ? 'گوجرانوالہ · 1854ء سے' : 'Gujranwala · Since 1854'}</p>
        <p className="press-plate-title">The Shafi Shifa Gazette</p>
        <p className="press-plate-ur font-urdu" dir="rtl">
          شافی شفا گزٹ
        </p>
        <svg className="press-plate-prism" viewBox="0 0 320 90" aria-hidden="true">
          <line className="pp-beam" x1="0" y1="45" x2="132.5" y2="45" />
          {NEON_SPECTRUM.map((c, i) => (
            <line
              key={c.key}
              className="pp-ray"
              x1="166.3"
              y1="64.5"
              x2="320"
              y2={40 + i * 8}
              stroke={c.hex}
              style={{ animationDelay: `${2000 + i * 70}ms` }}
            />
          ))}
          {/* Hexagonal prism: in through the left face, out through the lower-right face, 60° away */}
          <polygon className="pp-prism" points="155,19 177.5,32 177.5,58 155,71 132.5,58 132.5,32" />
          <line className="pp-prism" x1="132.5" y1="45" x2="166.3" y2="64.5" />
        </svg>
        <p className={`press-plate-line${ur ? ' font-urdu' : ''}`}>
          {ur
            ? 'ایک شہر کی نگہداشت، 172 برسوں میں چھپی ہوئی۔'
            : 'A city’s care, printed over 172 years.'}
        </p>
        <span className="press-plate-hint">{ur ? 'کھولنے کے لیے کہیں بھی ٹچ کریں' : 'Tap anywhere to open'}</span>
      </div>
    </div>
  );
};
