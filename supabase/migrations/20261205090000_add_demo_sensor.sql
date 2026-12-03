-- Uma: one shared sensor simulator for pitches.
-- Run after 20261204090000_add_zone_photos.sql.
--
-- While level is set (0-100), every phone's sensor button returns that
-- moisture instead of talking to an ESP32; null means use the real sensor.
-- Every signed-in phone reads it; only the demo account can change it.

create table public.demo_sensor (
  id boolean primary key default true check (id), -- exactly one row
  level smallint check (level between 0 and 100),
  updated_at timestamptz not null default now()
);

insert into public.demo_sensor (id, level) values (true, null);

alter table public.demo_sensor enable row level security;

grant select, update (level, updated_at) on table public.demo_sensor to authenticated;

create policy "demo_sensor: signed-in phones can read"
  on public.demo_sensor for select
  to authenticated
  using (true);

create policy "demo_sensor: only the demo account can change"
  on public.demo_sensor for update
  to authenticated
  using ((select auth.jwt() ->> 'email') = 'alfzmercado240@gmail.com')
  with check ((select auth.jwt() ->> 'email') = 'alfzmercado240@gmail.com');
