/**
 * The Neon theme's stylesheet is only for people who chose it (or whose phone is in dark mode), so it is not
 * part of everyone's first download. main.tsx waits for it before the first paint when Neon is the starting
 * theme, so there is no flash of the light theme; switching later loads it on the spot.
 */
import { retryImport } from '../lib/retryImport';

let pending: Promise<unknown> | null = null;

export function loadNeonStyles(): Promise<unknown> {
  if (!pending) {
    pending = retryImport(() => import('./neon.css')).catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}
