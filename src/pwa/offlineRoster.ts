/**
 * Pure helpers for the service worker (src/sw.ts), kept here so they can be tested without a worker.
 *
 * The live roster is public data (who sits where and when), never patient data, so it is the only API data the
 * phone keeps a copy of. In a hospital basement with no signal the page can still show the last roster it saw,
 * marked with the time it was saved.
 */
export const CACHED_AT_HEADER = 'X-Shafi-Cached-At';
export const OFFLINE_FALLBACK_HEADER = 'X-Shafi-Offline-Fallback';

/** Supabase REST tables the public roster page reads (anon key, read-only). */
export const ROSTER_TABLES = ['roster_doctors', 'roster_facilities', 'roster_shifts', 'roster_overrides', 'roster_night_cover'];

/** True for a GET that reads the public roster: our own /api/roster/* or the Supabase roster tables. */
export function isRosterRead(url: URL, method: string): boolean {
  if (method.toUpperCase() !== 'GET') return false;
  if (url.pathname.startsWith('/api/roster/')) return true;
  const m = url.pathname.match(/^\/rest\/v1\/([a-z_]+)$/);
  return Boolean(m && ROSTER_TABLES.includes(m[1]));
}

/** Fonts and specialty icons never change at the same URL: cache-first. */
export function isStaticClinicalAsset(url: URL): boolean {
  return url.pathname.startsWith('/fonts/') || url.pathname.startsWith('/specialty-icons/');
}

/** Copy of a network response with the time it was saved, so an offline answer can say how old it is. */
export async function stampForCache(res: Response, now: Date = new Date()): Promise<Response> {
  const headers = new Headers(res.headers);
  headers.set(CACHED_AT_HEADER, now.toISOString());
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers });
}

/** Copy of a cached response marked as served offline. */
export async function markOfflineFallback(res: Response): Promise<Response> {
  const headers = new Headers(res.headers);
  headers.set(OFFLINE_FALLBACK_HEADER, '1');
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers });
}

/** Files saved at install so the first screen opens with no signal. */
export const CRITICAL_PRECACHE = [
  '/',
  '/manifest.json',
  '/logo-192.png',
  '/fonts/plus-jakarta-sans-latin-wght-normal.woff2',
  '/fonts/noto-nastaliq-urdu-arabic-400-normal.woff2',
  '/fonts/noto-nastaliq-urdu-arabic-700-normal.woff2',
];
