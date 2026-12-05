-- Shafi Shifa (شافی شفا) · tighten public access to the live roster tables
-- Applied to the Shafishifa project on 2026-12-06. Safe to re-run.
--
-- The public site only reads these tables, through the RLS policies in 20261202_live_gujranwala_roster.sql.
-- Supabase also gives anon and authenticated TRUNCATE, TRIGGER and REFERENCES by default. RLS does not cover
-- TRUNCATE, so remove them. SELECT stays, so the site keeps working.
revoke truncate, trigger, references on
  public.roster_doctors, public.roster_facilities, public.roster_night_cover,
  public.roster_overrides, public.roster_shifts
from anon, authenticated;
