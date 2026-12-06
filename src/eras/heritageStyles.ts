/**
 * The Gazette's look (eras.css) and its ten decorative faces (fonts-heritage.css) are not needed to search for
 * a doctor, so they never block the first paint. They load once, right after the first screen is drawn,
 * or as soon as a heritage section asks for them.
 */
import { retryImport } from '../lib/retryImport';

let pending: Promise<unknown> | null = null;

export function loadHeritageStyles(): Promise<unknown> {
  if (!pending) {
    pending = retryImport(() => import('./HeritageBundle')).catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

/** Starts the load after the browser has painted and is idle (or after 1.2 s on browsers without idle callbacks). */
export function loadHeritageStylesAfterPaint(): void {
  if (typeof window === 'undefined') return;
  const start = () => void loadHeritageStyles().catch(() => {});
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
    .requestIdleCallback;
  if (ric) ric(start, { timeout: 1200 });
  else window.setTimeout(start, 1200);
}

/** For tests: forget the cached load. */
export function resetHeritageStylesForTests(): void {
  pending = null;
}
