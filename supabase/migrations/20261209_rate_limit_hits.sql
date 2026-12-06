-- T-11: Shared Postgres store for express-rate-limit (survives deploys and multiple instances).
-- Stores only hashed keys + fixed-window bucket start + hit count; never raw IPs.
-- Safe to re-run (idempotent). RLS enabled with zero public/anon/authenticated access.

create table if not exists public.rate_limit_hits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 1 check (count >= 0),
  primary key (key, window_start)
);

create index if not exists idx_rate_limit_hits_window_start
  on public.rate_limit_hits (window_start);

alter table public.rate_limit_hits enable row level security;

revoke all on table public.rate_limit_hits from public, anon, authenticated;
grant select, insert, update, delete on table public.rate_limit_hits to service_role;

-- Atomic fixed-window increment for (key, window_start).
create or replace function public.increment_rate_limit_hit(
  p_key text,
  p_window_start timestamptz
)
returns integer
language plpgsql
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.rate_limit_hits (key, window_start, count)
  values (p_key, p_window_start, 1)
  on conflict (key, window_start)
  do update set count = public.rate_limit_hits.count + 1
  returning count into v_count;

  return v_count;
end;
$$;

revoke all on function public.increment_rate_limit_hit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.increment_rate_limit_hit(text, timestamptz) to service_role;

-- Decrement helper (used only if a limiter enables skipFailedRequests/skipSuccessfulRequests).
create or replace function public.decrement_rate_limit_hit(
  p_key text,
  p_window_start timestamptz
)
returns void
language plpgsql
set search_path = public
as $$
begin
  update public.rate_limit_hits
  set count = greatest(count - 1, 0)
  where key = p_key
    and window_start = p_window_start;
end;
$$;

revoke all on function public.decrement_rate_limit_hit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.decrement_rate_limit_hit(text, timestamptz) to service_role;
