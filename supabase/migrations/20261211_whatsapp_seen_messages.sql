-- Shafi Shifa (شافی شفا) · Duplicate WhatsApp webhook message ID guard
-- Run after 20261210_whatsapp_provider_onboarding.sql. Safe to re-run.
-- Privacy (Rule R11): stores only Meta message_id and seen_at timestamp; never phone numbers or message text.

create table if not exists public.whatsapp_seen_messages (
  message_id text primary key,
  seen_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_seen_messages_seen_at
  on public.whatsapp_seen_messages (seen_at);

-- Server only (service role): RLS enabled with no policies.
alter table public.whatsapp_seen_messages enable row level security;
revoke all on public.whatsapp_seen_messages from anon, authenticated;
