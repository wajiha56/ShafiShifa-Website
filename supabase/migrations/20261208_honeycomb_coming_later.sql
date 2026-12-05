-- Shafi Shifa (شافی شفا) · Wazirabad nodes 25–30 are "coming later" (owner's choice 2026-12-05, middle way)
-- Run after 20261206_honeycomb_hub.sql. Safe to re-run. Applied to the Shafishifa project on 2026-12-06.
--
-- Wazirabad is now its own district, outside the current Gujranwala pilot (PROMPT 0 rule 4).
-- The nodes stay in the hub; bookings there are refused here too, because the app writes to
-- home_shifa_bookings directly with the public key (it does not always go through the server).
-- Same rule in the app: isNodeInPilot() in src/data/honeycombNodes.ts.

alter table public.honeycomb_nodes
  add column if not exists in_pilot boolean not null default true;

update public.honeycomb_nodes set in_pilot = (tehsil <> 'Wazirabad');

drop policy if exists "Allow public insert home shifa bookings" on public.home_shifa_bookings;
create policy "Allow public insert home shifa bookings" on public.home_shifa_bookings
  for insert to anon
  with check (
    exists (select 1 from public.honeycomb_nodes n where n.node_id = home_shifa_bookings.node_id and n.in_pilot)
  );
