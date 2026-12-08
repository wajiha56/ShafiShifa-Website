import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SessionRow } from './providerOnboarding.ts';

export function getServerSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

export class SupabaseOnboardingSessions {
  private readonly sb: SupabaseClient;

  constructor(sb: SupabaseClient) {
    this.sb = sb;
  }

  async get(phone: string): Promise<SessionRow | null> {
    const { data, error } = await this.sb
      .from('whatsapp_onboarding_sessions')
      .select(
        'phone_normalized, category, link_nonce_hash, link_expires_at, window_opened_at, opted_out_at, last_queue_id, updated_at'
      )
      .eq('phone_normalized', phone)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to load whatsapp_onboarding_sessions row: ${error.message}`
      );
    }

    return (data as SessionRow | null) ?? null;
  }

  async upsert(row: SessionRow): Promise<void> {
    const { error } = await this.sb
      .from('whatsapp_onboarding_sessions')
      .upsert(row, { onConflict: 'phone_normalized' });

    if (error) {
      throw new Error(
        `Failed to save whatsapp_onboarding_sessions row: ${error.message}`
      );
    }
  }
}
