import { useCallback, useEffect, useState } from 'react';
import { loadNeonStyles } from './loadNeonStyles';

export type ThemeName = 'gazette' | 'neon';
/** The brief's names for the two themes: broadsheet is the Gazette paper, dark is Neon. */
export type ThemeAlias = 'broadsheet' | 'dark';
export const THEME_ALIAS: Record<ThemeName, ThemeAlias> = { gazette: 'broadsheet', neon: 'dark' };

export { ClinicalZone } from './ClinicalZone';

export const THEME_KEY = 'shafishifa_theme_v1';
const LEGACY_KEY = 'ss_theme';

/** Reads the saved theme. Accepts both names ("broadsheet" or "gazette", "dark" or "neon") and the old key. */
export function readSavedTheme(): ThemeName | null {
  try {
    const raw = localStorage.getItem(THEME_KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw === 'gazette' || raw === 'broadsheet') return 'gazette';
    if (raw === 'neon' || raw === 'dark') return 'neon';
  } catch {
    /* storage blocked */
  }
  return null;
}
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

export function initialTheme(): ThemeName {
  const saved = readSavedTheme();
  if (saved) return saved;
  // First visit: follow the phone / Chromebook dark-mode setting.
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'neon' : 'gazette';
}

export function applyTheme(theme: ThemeName) {
  if (theme === 'neon') void loadNeonStyles().catch(() => {});
  const root = document.documentElement;
  root.dataset.theme = theme;
  // The brief's name, for styles and tools written against it (tokens.css answers to both).
  root.dataset.themeAlias = THEME_ALIAS[theme];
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
        localStorage.setItem(THEME_KEY, THEME_ALIAS[next]);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
