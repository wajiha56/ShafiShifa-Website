/**
 * Shafi Shifa service worker, built by vite-plugin-pwa (injectManifest), which adds the app files below.
 * - App shell and the critical clinical fonts: pre-cached.
 * - Roster reads: network first; offline, the last saved copy, stamped with X-Shafi-Cached-At and
 *   X-Shafi-Offline-Fallback so the page can say "saved at 10:42" instead of pretending to be live.
 * - Fonts and specialty icons: cache first.
 * - Nothing else from /api is cached: personal health data must not stay on shared phones.
 */
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import {
  CRITICAL_PRECACHE,
  isRosterRead,
  isStaticClinicalAsset,
  markOfflineFallback,
  stampForCache,
} from './pwa/offlineRoster';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sw = self as any;
type Entry = string | { url: string; revision: string | null };

// @ts-expect-error __WB_MANIFEST is replaced at build time with the list of app files.
const manifest: Entry[] = self.__WB_MANIFEST || [];
const listed = new Set(manifest.map((e) => (typeof e === 'string' ? e : e.url).replace(/^\//, '')));
const extras = CRITICAL_PRECACHE.filter((u) => !listed.has(u.replace(/^\//, '')) && u !== '/').map((url) => ({
  url,
  revision: 'clinical-v1',
}));
precacheAndRoute([...manifest, ...extras]);
cleanupOutdatedCaches();

// Single-page app: every page opens the shell, except pages the server or /public serve on their own.
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('index.html'), {
    denylist: [/^\/api\//, /^\/uc\//, /^\/dashboard\//, /^\/assets\/aistudio\//, /^\/\.well-known\//, /^\/(robots\.txt|sitemap\.xml)$/],
  })
);

const ROSTER_CACHE = 'ss-roster-v1';

registerRoute(
  ({ url, request }: { url: URL; request: Request }) => isRosterRead(url, request.method),
  async ({ request }: { request: Request }) => {
    const cache = await caches.open(ROSTER_CACHE);
    try {
      const res = await fetch(request);
      if (res.ok) await cache.put(request, await stampForCache(res.clone()));
      return res;
    } catch (err) {
      const saved = await cache.match(request);
      if (saved) return markOfflineFallback(saved);
      throw err;
    }
  }
);

registerRoute(
  ({ url }: { url: URL }) => isStaticClinicalAsset(url),
  new CacheFirst({
    cacheName: 'ss-static-clinical',
    plugins: [new ExpirationPlugin({ maxEntries: 120, maxAgeSeconds: 365 * 24 * 60 * 60 })],
  })
);

sw.addEventListener('message', (event: { data?: { type?: string } }) => {
  if (event.data?.type === 'SKIP_WAITING') sw.skipWaiting();
});
