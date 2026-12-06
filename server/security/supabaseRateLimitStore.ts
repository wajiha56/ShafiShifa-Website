import crypto from 'node:crypto';
import type { ClientRateLimitInfo, Options, Store } from 'express-rate-limit';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readRosterEnv } from '../roster/rosterWebhook.ts';

/**
 * T-11: Shared Supabase Postgres store for express-rate-limit.
 *
 * - Persists fixed-window counts in public.rate_limit_hits across deploys and instances.
 * - Hashes every key with HMAC-SHA256 so no raw IP address or user ID is stored in Postgres.
 * - Falls back seamlessly to an in-memory counter and logs one warning if Supabase is
 *   unconfigured or unreachable (never blocks valid requests on a DB outage).
 * - Deletes rows older than 24 hours on a throttled schedule during writes.
 */

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const FALLBACK_HASH_SALT = 'shafishifa-rate-limit-v1';
/** A slow or hibernating database must never hold up a request: after this, count in memory. */
export const RATE_LIMIT_DB_TIMEOUT_MS = 1500;

function withDbTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`rate_limit_hits timed out after ${ms}ms`)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

export interface RateLimitDbAdapter {
  increment(hashedKey: string, windowStartIso: string): Promise<number>;
  decrement?(hashedKey: string, windowStartIso: string): Promise<void>;
  resetKey?(hashedKey: string, windowStartIso: string): Promise<void>;
  deleteOlderThan(cutoffIso: string): Promise<void>;
}

export interface SupabaseRateLimitStoreOptions {
  /** Unique route/scope prefix so multiple limiters never collide in rate_limit_hits. */
  prefix: string;
  /** Optional custom adapter (for tests). Omit to use Supabase via readRosterEnv(). */
  adapter?: RateLimitDbAdapter | null;
  /** Optional salt override for key hashing (defaults to RATE_LIMIT_HASH_SALT / DOORSTEP_HASH_SALT). */
  salt?: string;
  /** Clock override for deterministic tests. */
  now?: () => Date;
  /** Minimum ms between 24h-old row cleanup sweeps (default 1 hour). */
  cleanupIntervalMs?: number;
  /** Row retention window in ms before deletion (default 24 hours). */
  retentionMs?: number;
  /** Max ms to wait for the database before counting in memory (default RATE_LIMIT_DB_TIMEOUT_MS). */
  dbTimeoutMs?: number;
  /** Optional logger for the one-time fallback warning. */
  warn?: (message: string) => void;
}

/**
 * Produces a deterministic, non-reversible key prefixed by limiter scope.
 * Raw IPs or identifiers never leave the server process.
 */
export function hashRateLimitKey(prefix: string, rawKey: string, salt?: string): string {
  const effectiveSalt =
    (salt && salt.trim()) ||
    process.env.RATE_LIMIT_HASH_SALT?.trim() ||
    process.env.DOORSTEP_HASH_SALT?.trim() ||
    process.env.ROSTER_CRON_SECRET?.trim() ||
    FALLBACK_HASH_SALT;
  const digest = crypto.createHmac('sha256', effectiveSalt).update(`${prefix}:${rawKey}`).digest('hex');
  return `${prefix}:${digest}`;
}

let cachedClientKey = '';
let cachedClient: SupabaseClient | null = null;

function getSharedSupabaseClient(): SupabaseClient | null {
  const env = readRosterEnv();
  if (!env.supabaseUrl || !env.serviceRoleKey) {
    return null;
  }
  const key = `${env.supabaseUrl}|${env.serviceRoleKey}`;
  if (cachedClient && cachedClientKey === key) {
    return cachedClient;
  }
  cachedClientKey = key;
  cachedClient = createClient(env.supabaseUrl, env.serviceRoleKey, {
    auth: { persistSession: false },
  });
  return cachedClient;
}

export function createSupabaseRateLimitAdapter(client: SupabaseClient): RateLimitDbAdapter {
  return {
    async increment(hashedKey: string, windowStartIso: string): Promise<number> {
      const { data, error } = await client.rpc('increment_rate_limit_hit', {
        p_key: hashedKey,
        p_window_start: windowStartIso,
      });
      if (error) {
        throw new Error(error.message || 'increment_rate_limit_hit RPC failed');
      }
      const totalHits = Number(data);
      if (!Number.isFinite(totalHits) || totalHits < 1) {
        throw new Error(`Invalid hit count returned from rate_limit_hits: ${String(data)}`);
      }
      return totalHits;
    },

    async decrement(hashedKey: string, windowStartIso: string): Promise<void> {
      const { error } = await client.rpc('decrement_rate_limit_hit', {
        p_key: hashedKey,
        p_window_start: windowStartIso,
      });
      if (error) {
        throw new Error(error.message || 'decrement_rate_limit_hit RPC failed');
      }
    },

    async resetKey(hashedKey: string, windowStartIso: string): Promise<void> {
      const { error } = await client
        .from('rate_limit_hits')
        .delete()
        .eq('key', hashedKey)
        .eq('window_start', windowStartIso);
      if (error) {
        throw new Error(error.message || 'rate_limit_hits resetKey delete failed');
      }
    },

    async deleteOlderThan(cutoffIso: string): Promise<void> {
      const { error } = await client
        .from('rate_limit_hits')
        .delete()
        .lt('window_start', cutoffIso);
      if (error) {
        throw new Error(error.message || 'rate_limit_hits cleanup delete failed');
      }
    },
  };
}

interface MemoryBucket {
  count: number;
  resetTimeMs: number;
}

/**
 * Creates a fresh express-rate-limit v8 Store instance backed by Supabase Postgres.
 * Each rateLimit() middleware must call this factory with its own unique `prefix`
 * (express-rate-limit v8 rejects reusing the exact same Store object across limiters).
 */
export function createSupabaseRateLimitStore(opts: SupabaseRateLimitStoreOptions): Store {
  const prefix = opts.prefix.trim() || 'default';
  const nowFn = opts.now ?? (() => new Date());
  const cleanupIntervalMs = opts.cleanupIntervalMs ?? DEFAULT_CLEANUP_INTERVAL_MS;
  const retentionMs = opts.retentionMs ?? ONE_DAY_MS;
  const warnFn = opts.warn ?? ((msg: string) => console.warn(msg));
  const hasExplicitAdapter = Object.prototype.hasOwnProperty.call(opts, 'adapter');

  let windowMs = DEFAULT_WINDOW_MS;
  let warnedOnce = false;
  let lastCleanupAtMs = -Infinity;
  let cleanupInFlight = false;
  const memoryHits = new Map<string, MemoryBucket>();

  const warnOnce = (reason: string) => {
    if (warnedOnce) return;
    warnedOnce = true;
    warnFn(
      `[Shafi Shifa RateLimit:${prefix}] Shared Postgres store unavailable (${reason}); falling back to in-memory rate limits.`
    );
  };

  const resolveAdapter = (): RateLimitDbAdapter | null => {
    if (hasExplicitAdapter) {
      return opts.adapter ?? null;
    }
    const client = getSharedSupabaseClient();
    return client ? createSupabaseRateLimitAdapter(client) : null;
  };

  const currentWindow = () => {
    const nowMs = nowFn().getTime();
    const effectiveWindow = windowMs > 0 ? windowMs : DEFAULT_WINDOW_MS;
    const windowStartMs = Math.floor(nowMs / effectiveWindow) * effectiveWindow;
    const resetTimeMs = windowStartMs + effectiveWindow;
    return {
      nowMs,
      windowStartIso: new Date(windowStartMs).toISOString(),
      resetTime: new Date(resetTimeMs),
      resetTimeMs,
    };
  };

  const pruneMemoryIfNeeded = (nowMs: number) => {
    if (memoryHits.size < 250) return;
    for (const [k, bucket] of memoryHits.entries()) {
      if (bucket.resetTimeMs <= nowMs) {
        memoryHits.delete(k);
      }
    }
  };

  const incrementMemory = (hashedKey: string, nowMs: number, resetTimeMs: number): ClientRateLimitInfo => {
    pruneMemoryIfNeeded(nowMs);
    const existing = memoryHits.get(hashedKey);
    if (!existing || existing.resetTimeMs <= nowMs) {
      memoryHits.set(hashedKey, { count: 1, resetTimeMs });
      return { totalHits: 1, resetTime: new Date(resetTimeMs) };
    }
    existing.count += 1;
    return { totalHits: existing.count, resetTime: new Date(existing.resetTimeMs) };
  };

  const maybeScheduleCleanup = (adapter: RateLimitDbAdapter, nowMs: number) => {
    if (cleanupInFlight) return;
    if (nowMs - lastCleanupAtMs < cleanupIntervalMs) return;
    lastCleanupAtMs = nowMs;
    cleanupInFlight = true;
    const cutoffIso = new Date(nowMs - retentionMs).toISOString();
    void Promise.resolve()
      .then(() => adapter.deleteOlderThan(cutoffIso))
      .catch((err) => {
        const msg = err instanceof Error ? err.message : String(err);
        warnOnce(`cleanup failed: ${msg}`);
      })
      .finally(() => {
        cleanupInFlight = false;
      });
  };

  return {
    localKeys: false,
    prefix,

    init(options: Options) {
      if (typeof options.windowMs === 'number' && options.windowMs > 0) {
        windowMs = options.windowMs;
      }
    },

    async increment(rawKey: string): Promise<ClientRateLimitInfo> {
      const { nowMs, windowStartIso, resetTime, resetTimeMs } = currentWindow();
      const hashedKey = hashRateLimitKey(prefix, rawKey, opts.salt);
      const adapter = resolveAdapter();

      if (!adapter) {
        warnOnce('Supabase credentials not configured');
        return incrementMemory(hashedKey, nowMs, resetTimeMs);
      }

      try {
        const totalHits = await withDbTimeout(
          adapter.increment(hashedKey, windowStartIso),
          opts.dbTimeoutMs ?? RATE_LIMIT_DB_TIMEOUT_MS
        );
        maybeScheduleCleanup(adapter, nowMs);
        return { totalHits, resetTime };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        warnOnce(msg);
        return incrementMemory(hashedKey, nowMs, resetTimeMs);
      }
    },

    async decrement(rawKey: string): Promise<void> {
      const { nowMs, windowStartIso } = currentWindow();
      const hashedKey = hashRateLimitKey(prefix, rawKey, opts.salt);
      const mem = memoryHits.get(hashedKey);
      if (mem && mem.resetTimeMs > nowMs && mem.count > 0) {
        mem.count -= 1;
      }
      const adapter = resolveAdapter();
      if (!adapter?.decrement) return;
      try {
        await adapter.decrement(hashedKey, windowStartIso);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        warnOnce(msg);
      }
    },

    async resetKey(rawKey: string): Promise<void> {
      const { windowStartIso } = currentWindow();
      const hashedKey = hashRateLimitKey(prefix, rawKey, opts.salt);
      memoryHits.delete(hashedKey);
      const adapter = resolveAdapter();
      if (!adapter?.resetKey) return;
      try {
        await adapter.resetKey(hashedKey, windowStartIso);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        warnOnce(msg);
      }
    },

    shutdown(): void {
      memoryHits.clear();
    },
  };
}
