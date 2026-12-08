-- Shafi Shifa (شافی شفا) · Global WhatsApp STOP opt-out list and 8:30 AM check-in confirmation column (SS-3).
-- Run after 20261211_whatsapp_seen_messages.sql.
--
-- Privacy (Rule R11):
--   - Stores ONLY recipient_hash = HMAC-SHA256(normalised_phone_or_bsuid, RATE_LIMIT_HASH_SALT).
--   - Never stores phone numbers, BSUIDs, or message text.
--   - Account deletion intentionally keeps this row so a deleted person is never messaged again.

create table if not exists whatsapp_opt_outs (
  recipient_hash text primary key,
  opted_out_at timestamptz not null default now()
);

alter table whatsapp_opt_outs enable row level security;
-- Server-only (service role): no anon or authenticated policies.

-- Track when a clinic last confirmed live Emerald status via the 8:30 AM check-in.
alter table if exists top6_directory
  add column if not exists last_confirmed_at timestamptz;
