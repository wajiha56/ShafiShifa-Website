import type { SupabaseClient } from '@supabase/supabase-js';

const RETENTION_MS = 3 * 24 * 60 * 60 * 1000;

export interface SeenMessageStore {
  /**
   * Atomically claims unseen message IDs and returns only the IDs claimed for the first time.
   * Empty IDs are passed through untouched.
   */
  claimUnseenIds(ids: string[], now?: Date): Promise<string[]>;
}

export function createInMemorySeenStore(): SeenMessageStore {
  const seen = new Map<string, number>();

  return {
    async claimUnseenIds(ids: string[], now: Date = new Date()): Promise<string[]> {
      const nowMs = now.getTime();
      for (const [id, seenMs] of seen) {
        if (nowMs - seenMs > RETENTION_MS) {
          seen.delete(id);
        }
      }

      const fresh: string[] = [];
      for (const id of ids) {
        if (!id) {
          fresh.push(id);
          continue;
        }
        if (seen.has(id)) continue;
        seen.set(id, nowMs);
        fresh.push(id);
      }
      return fresh;
    },
  };
}

/** A slow database must not hold up a clinic's roster command. */
const DB_TIMEOUT_MS = 2000;
const CLEANUP_EVERY_MS = 60 * 60 * 1000;

/**
 * Memory first, then Supabase (shared by all server instances). If the table is missing, or the
 * database is down or slow, the answer from memory stands.
 */
export function createSupabaseSeenStore(
  sb: SupabaseClient | null,
  memory: SeenMessageStore = createInMemorySeenStore()
): SeenMessageStore {
  if (!sb) return memory;
  let lastCleanupMs = 0;

  return {
    async claimUnseenIds(ids: string[], now: Date = new Date()): Promise<string[]> {
      const fresh = await memory.claimUnseenIds(ids, now);
      const toClaim = fresh.filter((id) => id.length > 0);
      if (toClaim.length === 0) return fresh;

      try {
        const { data, error } = await sb
          .from('whatsapp_seen_messages')
          .upsert(
            toClaim.map((message_id) => ({ message_id, seen_at: now.toISOString() })),
            { onConflict: 'message_id', ignoreDuplicates: true }
          )
          .select('message_id')
          .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));
        if (error) return fresh;

        if (now.getTime() - lastCleanupMs > CLEANUP_EVERY_MS) {
          lastCleanupMs = now.getTime();
          await sb
            .from('whatsapp_seen_messages')
            .delete()
            .lt('seen_at', new Date(now.getTime() - RETENTION_MS).toISOString())
            .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS))
            .then(undefined, () => undefined);
        }

        const claimed = new Set((data ?? []).map((r: { message_id: string }) => r.message_id));
        return fresh.filter((id) => id.length === 0 || claimed.has(id));
      } catch {
        return fresh;
      }
    },
  };
}

/**
 * Filters a Meta webhook payload so only messages with newly-claimed IDs remain.
 * Status-only payloads or payloads where every message was already seen yield empty messages arrays.
 */
export async function filterUnseenWebhookPayload(
  body: unknown,
  store: SeenMessageStore,
  now: Date = new Date()
): Promise<unknown> {
  if (!body || typeof body !== 'object') return body;
  const root = body as { entry?: unknown[] };
  if (!Array.isArray(root.entry)) return body;

  const allIds: string[] = [];
  for (const entry of root.entry as Array<{ changes?: Array<{ value?: { messages?: Array<{ id?: string }> } }> }>) {
    for (const change of entry?.changes ?? []) {
      for (const m of change?.value?.messages ?? []) {
        if (typeof m?.id === 'string' && m.id.length > 0) {
          allIds.push(m.id);
        }
      }
    }
  }

  if (allIds.length === 0) return body;

  const claimed = new Set(await store.claimUnseenIds(allIds, now));

  return {
    ...root,
    entry: (root.entry as Array<Record<string, unknown>>).map((entry) => {
      const changes = Array.isArray(entry.changes) ? entry.changes : [];
      return {
        ...entry,
        changes: changes.map((change: Record<string, unknown>) => {
          const value =
            change.value && typeof change.value === 'object'
              ? (change.value as Record<string, unknown>)
              : null;
          if (!value || !Array.isArray(value.messages)) return change;

          const keptMessages = (value.messages as Array<{ id?: string }>).filter(
            (m) => typeof m?.id !== 'string' || m.id.length === 0 || claimed.delete(m.id)
          );

          return {
            ...change,
            value: {
              ...value,
              messages: keptMessages,
            },
          };
        }),
      };
    }),
  };
}
