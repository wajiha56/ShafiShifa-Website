import React from 'react';
import { Newspaper } from 'lucide-react';
import { NEON_SPECTRUM, type ThemeName } from '../theme/useTheme';

/** Gazette (cream newsprint) ⇄ Neon (7 rays on black). */
export const ThemeToggle: React.FC<{ theme: ThemeName; onToggle: () => void; lang: 'en' | 'ur'; compact?: boolean }> = ({
  theme,
  onToggle,
  lang,
  compact = false,
}) => {
  const neon = theme === 'neon';
  const label = neon
    ? lang === 'ur' ? 'گزٹ تھیم' : 'Gazette theme'
    : lang === 'ur' ? 'نیون تھیم' : 'Neon theme';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={neon}
      aria-label={`Switch to ${neon ? 'Gazette' : 'Neon'} theme`}
      title={label}
      className={`theme-toggle inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white text-xs font-semibold text-stone-800 hover:bg-stone-100 transition-colors ${
        compact ? 'p-1.5' : 'px-3 py-1.5 min-h-11 w-full justify-center'
      }`}
    >
      {neon ? (
        <Newspaper className="w-4 h-4" aria-hidden="true" />
      ) : (
        // a tiny prism spectrum: one glance tells you what Neon mode is
        <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
          {NEON_SPECTRUM.map((c, i) => (
            <span key={c.key} className="w-[3px] rounded-full" style={{ background: c.hex, height: `${8 + (i % 3) * 3}px` }} />
          ))}
        </span>
      )}
      {!compact && <span className={lang === 'ur' ? 'font-urdu' : ''}>{label}</span>}
    </button>
  );
};
