-- Shafi Shifa (شافی شفا) · What happened after a provider was approved (SS-4A). Run after 20261212. Safe to re-run.
-- If the unique index fails, two approved rows already hold the same licence: reject one, then run this again.
alter table public.hbcs_onboarding_queue
  add column if not exists publish_state text not null default 'not_sent'
    check (publish_state in ('not_sent', 'sent_to_honeybee', 'listed', 'failed')),
  add column if not exists honeybee_tracking_id text,
  add column if not exists public_doc_id text,
  add column if not exists publish_error text check (char_length(publish_error) <= 300),
  add column if not exists licence_key text
    generated always as (regexp_replace(upper(license_or_council_id), '[^A-Z0-9]', '', 'g')) stored;

create unique index if not exists uq_hbcs_approved_licence
  on public.hbcs_onboarding_queue (onboarding_category, licence_key)
  where verification_status = 'Approved';
