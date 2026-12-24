create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  workload jsonb not null,
  result jsonb not null,
  email text null,
  company_name text null,
  role text null,
  spend_band text null
);

alter table public.reports enable row level security;

-- Lead-capture fields for Day 4. Never select or render these fields on public reports or OG images.
revoke all on table public.reports from anon, authenticated;

grant select, insert, update
on table public.reports
to service_role;

-- Day 4: atomic daily hard cap for plain-English AI intake.
create table if not exists public.intake_usage (
  day date primary key,
  request_count integer not null default 0 check (request_count >= 0)
);

alter table public.intake_usage enable row level security;

revoke all on table public.intake_usage from anon, authenticated;
revoke all on table public.intake_usage from public;
grant select, insert, update on table public.intake_usage to service_role;

create or replace function public.consume_intake_usage(p_day date, p_limit integer)
returns table (allowed boolean, request_count integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.intake_usage (day, request_count)
  values (p_day, 1)
  on conflict (day) do update
    set request_count = public.intake_usage.request_count + 1
  where public.intake_usage.request_count < p_limit
  returning public.intake_usage.request_count into v_count;

  if v_count is null then
    select public.intake_usage.request_count
      into v_count
      from public.intake_usage
      where public.intake_usage.day = p_day;
    allowed := false;
  else
    allowed := true;
  end if;

  request_count := coalesce(v_count, 0);
  return next;
end;
$$;

revoke all on function public.consume_intake_usage(date, integer) from public;
revoke all on function public.consume_intake_usage(date, integer) from anon, authenticated;
grant execute on function public.consume_intake_usage(date, integer) to service_role;