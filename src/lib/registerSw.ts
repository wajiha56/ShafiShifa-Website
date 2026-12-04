import { useEffect, useState } from 'react';

/**
 * Registers /sw.js (built from src/sw.ts) once the page has loaded, in production only, so it never competes
 * with the first screen for bandwidth.
 */
export function registerShafiServiceWorker(opts: { isProd?: boolean } = {}): boolean {
  const isProd = opts.isProd ?? import.meta.env.PROD;
  if (!isProd || typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  const register = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((err) => {
      console.warn('[Shafi Shifa] Service worker not registered:', err);
    });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
  return true;
}

/** True while the phone has no connection. Follows the browser's online and offline events. */
export function useNetworkStatus(): { isOffline: boolean } {
  const [isOffline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return { isOffline };
}
