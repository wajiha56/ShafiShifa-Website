-- Shafi Shifa (شافی شفا) · Neuro-UX: visit facts, roster heartbeat, doorstep truth
-- Run once in the Supabase SQL editor, after 20261202_live_gujranwala_roster.sql. Safe to re-run.
--
-- The runbook named a table "gujranwala_live_roster". This project keeps the roster in the
-- roster_* tables from 20261202, so the columns go where the data already lives:
--   doctor facts   -> roster_doctors
--   clinic facts   -> roster_facilities
--   heartbeat      -> roster_overrides
-- Every new fact column is nullable with no default: a missing value shows as nothing on the page,
-- never as an invented number (PROMPT 0, rule 5).

-- ------------------------------------------------------- visit facts (optional)
alter table public.roster_doctors
  add column if not exists fee_pkr int check (fee_pkr is null or fee_pkr between 1 and 100000),
  add column if not exists is_female_doctor boolean,
  add column if not exists pmdc_number text check (pmdc_number is null or char_length(pmdc_number) between 3 and 20),
  -- Only set by an admin after checking the PMDC register. Never true without a number.
  add column if not exists pmdc_verified boolean not null default false;

do $$ begin
  alter table public.roster_doctors
    add constraint roster_doctors_verified_needs_number check (not pmdc_verified or pmdc_number is not null);
exception when duplicate_object then null; end $$;

alter table public.roster_facilities
  add column if not exists female_staff_available boolean,
  add column if not exists ground_floor_accessible boolean,
  add column if not exists queue_mode text check (queue_mode is null or queue_mode in ('walk_in', 'token')),
  add column if not exists avg_wait_minutes int check (avg_wait_minutes is null or avg_wait_minutes between 1 and 600),
  add column if not exists lat double precision check (lat is null or lat between -90 and 90),
  add column if not exists lng double precision check (lng is null or lng between -180 and 180);

-- ----------------------------------------------------------- heartbeat state
-- A "sitting now" row is live only while someone keeps confirming it. At 2.5 h without a confirmation
-- the desk gets a one-tap WhatsApp question; at 3 h the row expires and the page shows
-- "Usual hours, call to confirm" again (server/roster/rosterHeartbeat.ts).
alter table public.roster_overrides
  add column if not exists nudge_sent_at timestamptz,
  add column if not exists decay_reason text
    check (decay_reason is null or decay_reason in ('heartbeat_timeout', 'doorstep_mismatch', 'closed_by_desk')),
  -- The WhatsApp number that set the row: who the heartbeat question goes to. Private, like status_note.
  add column if not exists confirmed_by_phone text check (confirmed_by_phone is null or confirmed_by_phone ~ '^92[0-9]{10}$');

create index if not exists idx_roster_overrides_live
  on public.roster_overrides (status, updated_at) where status = 'sitting_now';

-- The public column grant from 20261202 stays as it is: nudge_sent_at, decay_reason and
-- confirmed_by_phone are NOT granted to anon or authenticated.

-- ------------------------------------------------------ doorstep truth reports
-- "Was the doctor there?" answers from patients' phones, 25+ minutes after they tapped Call or Directions.
-- reporter_hash is an HMAC of a random per-phone id: not a phone number, name or health detail.
create table if not exists public.doorstep_truth_reports (
  intent_id text primary key check (char_length(intent_id) between 8 and 64),
  shift_id text not null references public.roster_shifts(shift_id) on delete cascade,
  doctor_id text not null references public.roster_doctors(doctor_id) on delete cascade,
  facility_id text not null references public.roster_facilities(facility_id) on delete cascade,
  effective_date date not null,
  outcome text not null check (outcome in ('open_confirmed', 'closed_mismatch')),
  reporter_hash text not null check (char_length(reporter_hash) = 64),
  tapped_at timestamptz not null,
  answered_at timestamptz not null,
  received_at timestamptz not null default now(),
  check (answered_at >= tapped_at),
  -- One answer per phone per sitting: the same phone cannot outvote others.
  unique (shift_id, effective_date, reporter_hash)
);

create index if not exists idx_doorstep_reports_recent
  on public.doorstep_truth_reports (shift_id, outcome, answered_at);

-- A thank-you tally per phone (count only). Points are never money, discounts or payments.
create table if not exists public.community_health_points (
  reporter_hash text primary key check (char_length(reporter_hash) = 64),
  points int not null default 0 check (points >= 0),
  last_awarded_at timestamptz not null default now()
);

create or replace function public.award_community_point(p_reporter_hash text)
returns int language sql security definer set search_path = public as $$
  insert into public.community_health_points (reporter_hash, points, last_awarded_at)
  values (p_reporter_hash, 1, now())
  on conflict (reporter_hash) do update
    set points = community_health_points.points + 1, last_awarded_at = now()
  returning points;
$$;

-- --------------------------------------------------------------- security
-- Server only (service_role bypasses RLS). No policies = no public access at all.
alter table public.doorstep_truth_reports  enable row level security;
alter table public.community_health_points enable row level security;
revoke all on public.doorstep_truth_reports, public.community_health_points from anon, authenticated;
revoke execute on function public.award_community_point(text) from public, anon, authenticated;
grant execute on function public.award_community_point(text) to service_role;
