-- Shafi Shifa (شافی شفا) · Link roster doctors to their Firestore record
-- Run once in the Supabase SQL editor, after 20261203_neuro_ux_heartbeat_and_doorstep.sql. Safe to re-run.
--
-- Who owns what is written down in docs/DATA_OWNERSHIP.md. In short:
--   Firestore doctors/{id}  = registration and verification (private), mirrored to doctors_public
--   Supabase roster_doctors = where and when the doctor sits (public roster)
-- firestore_doctor_id holds the Firestore doctors/{id} document id, which is the same value that
-- doctors_public stores as originalProviderId. It is a pointer only: no field is copied either way.
--
-- Nullable, no default: most roster doctors are not linked yet, and an empty link shows nothing
-- (PROMPT 0, rule 5). Unique: one Firestore doctor maps to at most one roster doctor.

alter table public.roster_doctors
  add column if not exists firestore_doctor_id text
    check (firestore_doctor_id is null or firestore_doctor_id ~ '^[A-Za-z0-9_-]{1,128}$');

create unique index if not exists roster_doctors_firestore_doctor_id_key
  on public.roster_doctors (firestore_doctor_id)
  where firestore_doctor_id is not null;

comment on column public.roster_doctors.firestore_doctor_id is
  'Firestore doctors/{id} (= doctors_public.originalProviderId). Pointer only; see docs/DATA_OWNERSHIP.md.';

-- Visibility: roster_doctors is readable by anon at table level (20261202), and the live page
-- reads it with select("*"), so this column is public like the others. That is acceptable: it is
-- an id, not a fact, and firestore.rules only lets the public read doctors/{id} once verified.
-- The server reads it with the service_role key for GET /api/v1/doctors/:id/summary.
