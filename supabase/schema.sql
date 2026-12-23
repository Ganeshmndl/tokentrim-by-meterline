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