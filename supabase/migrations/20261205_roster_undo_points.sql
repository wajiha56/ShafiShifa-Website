-- Shafi Shifa (شافی شفا) · UNDO for WhatsApp roster changes (AUDIT-24 / 45)
-- Run once in the Supabase SQL editor, after 20261203_neuro_ux_heartbeat_and_doorstep.sql. Safe to re-run.
--
-- One row per shift: the state it was in before its latest WhatsApp change, so "UNDO <shift_id>" can put it
-- back within 10 minutes even if the server restarted or another instance answers.
-- Until this is run, the server keeps the same information in memory instead (and says nothing breaks).

create table if not exists public.roster_undo_points (
  shift_id text primary key,
  effective_date date not null,
  -- The override row as it was before the change, or null when there was none (UNDO then clears).
  previous jsonb,
  saved_at timestamptz not null default now()
);

create index if not exists roster_undo_points_saved_at_idx on public.roster_undo_points (saved_at);

-- Server only: the service role writes and reads it; the public site never sees it.
alter table public.roster_undo_points enable row level security;
revoke all on public.roster_undo_points from anon, authenticated;
