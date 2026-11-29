import { useCallback, useEffect, useState } from 'react';

export type ThemeName = 'gazette' | 'neon';

const KEY = 'ss_theme';
const META_COLOR: Record<ThemeName, string> = { gazette: '#F6F1E7', neon: '#000000' };

/** The 7 neon rays, in spectrum order (red → violet). Used by the theme and the Prism of Shifa. */
export const NEON_SPECTRUM = [
  { key: 'red', hex: '#FF2D55' },
  { key: 'orange', hex: '#FF9F0A' },
  { key: 'yellow', hex: '#FFE600' },
  { key: 'green', hex: '#39FF14' },
  { key: 'cyan', hex: '#00F0FF' },
  { key: 'blue', hex: '#3D7BFF' },
  { key: 'violet', hex: '#BF5AF2' },
] as const;

function initialTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'gazette' || saved === 'neon') return saved;
  } catch {
    /* storage blocked */
  }
  // First visit: follow the phone / Chromebook dark-mode setting.
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
}

export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme === 'neon' ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeName>(initialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: ThemeName = t === 'gazette' ? 'neon' : 'gazette';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
