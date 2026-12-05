-- Shafi Shifa (شافی شفا) · Security fixes from the Supabase security advisor
-- Applied to the Shafishifa Supabase project on 2026-12-05. Safe to re-run, and a no-op on a database
-- that does not have these objects (they were created outside this repo).
--
-- 1. patients had RLS policies but RLS was OFF, so anyone with the public anon key could read and change it.
--    The table was empty when this ran. Turning RLS on makes the existing staff policy take effect.
-- 2. handle_patient_discharge() is a trigger function (on_encounter_discharged on encounters), but anon and
--    signed-in users could also call it directly through /rest/v1/rpc. Triggers still fire after this.
do $$
begin
  if to_regclass('public.patients') is not null then
    execute 'alter table public.patients enable row level security';
  end if;

  if to_regprocedure('public.handle_patient_discharge()') is not null then
    execute 'revoke execute on function public.handle_patient_discharge() from public, anon, authenticated';
    execute 'alter function public.handle_patient_discharge() set search_path = public';
  end if;
end $$;
