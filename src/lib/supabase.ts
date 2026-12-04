import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CACHED_AT_HEADER, OFFLINE_FALLBACK_HEADER } from '../pwa/offlineRoster';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export interface RosterCacheInfo {
  /** True when the last roster answer came from the phone's saved copy, not the network. */
  offline: boolean;
  /** When that saved copy was made. */
  cachedAt: Date | null;
}

let lastInfo: RosterCacheInfo = { offline: false, cachedAt: null };

/** What the service worker said about the most recent roster read. */
export function getRosterCacheInfo(): RosterCacheInfo {
  return lastInfo;
}

/** Wraps fetch so the page learns when the service worker answered from its saved copy. */
export function makeCacheAwareFetch(base: typeof fetch = (input, init) => fetch(input, init)): typeof fetch {
  return async (input, init) => {
    const res = await base(input, init);
    const offline = res.headers.get(OFFLINE_FALLBACK_HEADER) === '1';
    const stamp = res.headers.get(CACHED_AT_HEADER);
    const cachedAt = offline && stamp && !Number.isNaN(Date.parse(stamp)) ? new Date(stamp) : null;
    lastInfo = { offline, cachedAt };
    return res;
  };
}

/**
 * Browser client for the live roster (anon key, read-only through RLS).
 * null until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, { auth: { persistSession: false }, global: { fetch: makeCacheAwareFetch() } })
    : null;
