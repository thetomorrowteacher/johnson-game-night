-- All-time leaderboard: one row per person per finished round. Only the gamenight edge function (service role) can read or write it.
create table public.gamenight_scores (
  session text not null,
  n integer not null,
  who text not null,
  name text not null,
  av text not null default '',
  game text not null,
  points smallint not null check (points between 0 and 50),
  win boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (session, n, who)
);
alter table public.gamenight_scores enable row level security;
revoke all on public.gamenight_scores from anon, authenticated;
grant all on public.gamenight_scores to service_role;

create function public.gamenight_leaders()
returns table (name text, av text, points bigint, wins bigint, rounds bigint)
language sql stable security invoker set search_path = ''
as $$
  select (array_agg(s.name order by s.created_at desc))[1], (array_agg(s.av order by s.created_at desc))[1],
         sum(s.points), count(*) filter (where s.win), count(*)
  from public.gamenight_scores s
  group by s.who
  having sum(s.points) > 0
  order by 3 desc, 4 desc, 5
  limit 20
$$;
revoke all on function public.gamenight_leaders() from public, anon, authenticated;
grant execute on function public.gamenight_leaders() to service_role;
