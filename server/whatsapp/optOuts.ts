/**
 * Shafi Shifa (شافی شفا) · Global WhatsApp STOP opt-out list (SS-3).
 *
 * Stores only recipient_hash = HMAC-SHA256(normalised_phone_or_bsuid, RATE_LIMIT_HASH_SALT)
 * in Supabase table `whatsapp_opt_outs`. No phone number and no message text are ever stored.
 *
 * Fail-closed guarantee: if the opt-out list cannot be read (missing salt, missing Supabase,
 * or query error), messages we start are blocked. cloudApi.ts lists the exceptions.
 *
 * Never change RATE_LIMIT_HASH_SALT once STOP is live: the old hashes would match nobody and people
 * who sent STOP would be messaged again.
 */
import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { normalizePakistanPhone } from '../../src/roster/createGujranwalaWebhook.ts';
import { getServerSupabase } from './SupabaseOnboardingSessions.ts';

/** A slow database must not hold up the webhook or an admin's click. */
const DB_TIMEOUT_MS = 3000;

export type OptOutRecipient = { phone: string } | { bsuid: string };

export type OptOutCheckResult =
  | { ok: true; optedOut: boolean }
  | { ok: false; reason: 'opt_out_check_failed' };

export interface OptOutStore {
  isOptedOut(recipient: OptOutRecipient): Promise<OptOutCheckResult>;
  optOut(recipient: OptOutRecipient): Promise<{ ok: boolean }>;
  optIn(recipient: OptOutRecipient): Promise<{ ok: boolean }>;
}

/**
 * Normalises a phone number (Pakistan 92XXXXXXXXXX when applicable, otherwise digits only)
 * or trims a BSUID, then computes HMAC-SHA256 with RATE_LIMIT_HASH_SALT.
 * Returns null if the recipient is empty or the salt is missing.
 */
export function hashOptOutRecipient(
  recipient: OptOutRecipient,
  salt: string = process.env.RATE_LIMIT_HASH_SALT || ''
): string | null {
  const cleanSalt = salt.trim();
  if (!cleanSalt) return null;

  let key = '';
  if ('phone' in recipient) {
    const raw = recipient.phone.trim();
    if (!raw) return null;
    const pk = normalizePakistanPhone(raw);
    key = pk || raw.replace(/[^\d]/g, '');
  } else if ('bsuid' in recipient) {
    key = recipient.bsuid.trim();
  }

  if (!key) return null;
  return crypto.createHmac('sha256', cleanSalt).update(key, 'utf8').digest('hex');
}

export function createSupabaseOptOutStore(
  sb: SupabaseClient,
  salt: string = process.env.RATE_LIMIT_HASH_SALT || ''
): OptOutStore {
  return {
    async isOptedOut(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false, reason: 'opt_out_check_failed' };
      try {
        const { data, error } = await sb
          .from('whatsapp_opt_outs')
          .select('recipient_hash')
          .eq('recipient_hash', hash)
          .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS))
          .maybeSingle();
        if (error) return { ok: false, reason: 'opt_out_check_failed' };
        return { ok: true, optedOut: Boolean(data?.recipient_hash) };
      } catch {
        return { ok: false, reason: 'opt_out_check_failed' };
      }
    },

    async optOut(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false };
      try {
        const { error } = await sb
          .from('whatsapp_opt_outs')
          .upsert(
            { recipient_hash: hash, opted_out_at: new Date().toISOString() },
            { onConflict: 'recipient_hash' }
          )
          .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));
        return { ok: !error };
      } catch {
        return { ok: false };
      }
    },

    async optIn(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false };
      try {
        const { error } = await sb
          .from('whatsapp_opt_outs')
          .delete()
          .eq('recipient_hash', hash)
          .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));
        return { ok: !error };
      } catch {
        return { ok: false };
      }
    },
  };
}

export function createInMemoryOptOutStore(
  salt: string = 'test-rate-limit-hash-salt-0123456789'
): OptOutStore & { size: () => number; hasHash: (hash: string) => boolean } {
  const hashes = new Set<string>();
  return {
    async isOptedOut(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false, reason: 'opt_out_check_failed' };
      return { ok: true, optedOut: hashes.has(hash) };
    },
    async optOut(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false };
      hashes.add(hash);
      return { ok: true };
    },
    async optIn(recipient) {
      const hash = hashOptOutRecipient(recipient, salt);
      if (!hash) return { ok: false };
      hashes.delete(hash);
      return { ok: true };
    },
    size: () => hashes.size,
    hasHash: (hash: string) => hashes.has(hash),
  };
}

let defaultOptOutStoreOverride: OptOutStore | null | undefined = undefined;

/** Test/server hook to inject a custom OptOutStore globally for cloudApi.ts. */
export function setDefaultOptOutStore(store: OptOutStore | null | undefined): void {
  defaultOptOutStoreOverride = store;
}

/** Resolves the active OptOutStore (or null when Supabase/salt is unavailable). */
export function getDefaultOptOutStore(
  env: Record<string, string | undefined> = process.env
): OptOutStore | null {
  if (defaultOptOutStoreOverride !== undefined) {
    return defaultOptOutStoreOverride;
  }
  const salt = (env.RATE_LIMIT_HASH_SALT || '').trim();
  if (!salt) return null;
  const sb = getServerSupabase();
  if (!sb) return null;
  return createSupabaseOptOutStore(sb, salt);
}
