-- The family's own days, for the birthday and anniversary editions. Only the gamenight-today function can read it.
-- Do not add the dates here: this repository is public. They are entered by hand in the database.
create table if not exists public.gamenight_days (
  who text primary key check (who in ('coral', 'eden', 'ennis', 'essence', 'anniversary')),
  month smallint not null check (month between 1 and 12),
  day smallint not null check (day between 1 and 31),
  -- how many days ahead the decorations start to go up
  lead smallint not null default 14 check (lead between 0 and 60),
  -- birthdays before this day were never on offer, so they are not "missed"
  since date not null default current_date
);
alter table public.gamenight_days enable row level security;
revoke all on public.gamenight_days from anon, authenticated;
