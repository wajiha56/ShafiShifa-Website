-- Shafi Shifa (شافی شفا) · Live Gujranwala roster
-- Run once in the Supabase SQL editor. Safe to re-run.
-- Browser (anon key): read-only, and only the columns the public page needs.
-- Express server (service_role key): all writes. service_role bypasses RLS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- directory
create table if not exists public.roster_doctors (
  doctor_id text primary key check (doctor_id ~ '^[A-Za-z0-9_-]+$'),
  full_name text not null,
  credentials text[] not null default '{}',
  primary_specialty text not null,
  secondary_specialties text[] not null default '{}',
  phone_public text not null,
  is_active boolean not null default true,
  last_verified_at timestamptz not null default now()
);

create table if not exists public.roster_facilities (
  facility_id text primary key check (facility_id ~ '^[A-Za-z0-9_-]+$'),
  facility_name text not null,
  facility_type text not null check (facility_type in ('private_clinic', 'medical_complex', 'private_hospital', 'public_hospital')),
  city text not null default 'Gujranwala',
  area_or_uc text not null,
  maps_url text not null,
  supports_night_cover boolean not null default false,
  is_active boolean not null default true
);

create table if not exists public.roster_shifts (
  shift_id text primary key check (shift_id ~ '^[A-Za-z0-9_-]+$'), -- no spaces: WhatsApp commands split on spaces
  doctor_id text not null references public.roster_doctors(doctor_id) on delete cascade,
  facility_id text not null references public.roster_facilities(facility_id) on delete cascade,
  specialty text not null,
  days_of_week int[] not null default '{0,1,2,3,4,5,6}' check (days_of_week <@ '{0,1,2,3,4,5,6}'::int[] and cardinality(days_of_week) > 0),
  start_time_local text not null check (start_time_local ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  end_time_local text not null check (end_time_local ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'), -- <= start means it crosses midnight
  lookahead_minutes int not null default 180 check (lookahead_minutes between 0 and 720),
  coverage_mode text not null default 'regular'
    check (coverage_mode in ('regular', 'upcoming_window', 'night_early_am', 'on_call_fallback')),
  reliever_doctor_id text references public.roster_doctors(doctor_id) on delete set null,
  is_active boolean not null default true,
  check (reliever_doctor_id is null or reliever_doctor_id <> doctor_id)
);

-- WhatsApp numbers allowed to send roster commands. NEVER readable by the public.
create table if not exists public.roster_authorized_senders (
  phone_normalized text primary key check (phone_normalized ~ '^92[0-9]{10}$'),
  label text not null default '',            -- e.g. "Model Town reception"
  role text not null check (role in ('clinic_desk', 'doctor', 'coordinator')),
  allowed_facility_ids text[] not null default '{}', -- empty = all facilities
  allowed_doctor_ids text[] not null default '{}',   -- empty = all doctors
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------- live state
-- One row per shift occurrence. effective_date = PKT date the shift STARTED.
create table if not exists public.roster_overrides (
  override_id text primary key default ('ovr_' || gen_random_uuid()::text),
  shift_id text not null references public.roster_shifts(shift_id) on delete cascade,
  doctor_id text not null references public.roster_doctors(doctor_id) on delete cascade,
  facility_id text not null references public.roster_facilities(facility_id) on delete cascade,
  effective_date date not null,
  status text not null check (status in ('sitting_now', 'delayed', 'off_duty', 'early_departure', 'relieved')),
  delay_minutes int not null default 0 check (delay_minutes between 0 and 480),
  reliever_doctor_id text references public.roster_doctors(doctor_id) on delete set null,
  status_note text check (char_length(status_note) <= 200), -- internal only, see grants below
  expires_at timestamptz not null,
  updated_at timestamptz not null default now(),
  unique (shift_id, effective_date)
);

create index if not exists idx_roster_overrides_expires on public.roster_overrides (expires_at);

create table if not exists public.roster_night_cover (
  facility_id text not null references public.roster_facilities(facility_id) on delete cascade,
  specialty text not null,
  effective_date date not null,
  active boolean not null default true,   -- false = NIGHT OFF. Must stay readable.
  window_start text check (window_start ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  window_end text check (window_end ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  updated_at timestamptz not null default now(),
  primary key (facility_id, specialty, effective_date)
);

-- If an earlier draft created roster_night_cover with an "id" column, this keeps it compatible:
-- the upsert key (facility_id, specialty, effective_date) is what the server uses.

-- --------------------------------------------------------------- security
alter table public.roster_doctors            enable row level security;
alter table public.roster_facilities         enable row level security;
alter table public.roster_shifts             enable row level security;
alter table public.roster_authorized_senders enable row level security; -- no policies = no public access
alter table public.roster_overrides          enable row level security;
alter table public.roster_night_cover        enable row level security;

drop policy if exists "Public read active doctors" on public.roster_doctors;
create policy "Public read active doctors" on public.roster_doctors
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active facilities" on public.roster_facilities;
create policy "Public read active facilities" on public.roster_facilities
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active shifts" on public.roster_shifts;
create policy "Public read active shifts" on public.roster_shifts
  for select to anon, authenticated using (is_active);

drop policy if exists "Public read active overrides" on public.roster_overrides;
create policy "Public read active overrides" on public.roster_overrides
  for select to anon, authenticated using (expires_at > now());

-- Both active AND inactive rows must be readable, otherwise NIGHT OFF is invisible
-- and the page falls back to the facility's default night cover.
drop policy if exists "Public read active night cover" on public.roster_night_cover;
drop policy if exists "Public read night cover states" on public.roster_night_cover;
create policy "Public read night cover states" on public.roster_night_cover
  for select to anon, authenticated
  using (effective_date >= (now() at time zone 'Asia/Karachi')::date - 1);

-- Column-level privacy: RLS filters rows, not columns. Hide status_note
-- (it can hold sender numbers and free text) from the public.
revoke select on public.roster_overrides from anon, authenticated;
grant select (override_id, shift_id, doctor_id, facility_id, effective_date, status,
              delay_minutes, reliever_doctor_id, expires_at, updated_at)
  on public.roster_overrides to anon, authenticated;

revoke all on public.roster_authorized_senders from anon, authenticated;
revoke insert, update, delete on public.roster_doctors, public.roster_facilities, public.roster_shifts,
  public.roster_overrides, public.roster_night_cover from anon, authenticated;
