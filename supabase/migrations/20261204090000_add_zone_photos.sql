-- Uma: one photo per zone, shown instead of the default sketch.
-- Run after 20261123090000_add_sensor_readings.sql.
--
-- Each photo is stored as zone-photos/<zone id>.jpg, so no table column is
-- needed: the app loads that address and falls back to the sketch when there
-- is no file. The bucket is public-read so images load by URL (zone ids are
-- random UUIDs); only the farm's owner can add or replace a photo, the same
-- rule as editing the zone.

insert into storage.buckets (id, name, public)
values ('zone-photos', 'zone-photos', true)
on conflict (id) do nothing;

-- The zone's farm owner, from a file name like "<zone id>.jpg". Unknown names give false.
create function private.owns_zone_photo(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.zones z
    where z.id::text = split_part(p_name, '.', 1)
      and private.owns_farm(z.farm_id)
  );
$$;

revoke all on function private.owns_zone_photo(text) from public, anon;
grant execute on function private.owns_zone_photo(text) to authenticated;

create policy "zone photos: farm owner can add"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'zone-photos' and private.owns_zone_photo(name));

-- Replacing a photo (upsert) needs select and update as well as insert.
create policy "zone photos: farm owner can see"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'zone-photos' and private.owns_zone_photo(name));

create policy "zone photos: farm owner can replace"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'zone-photos' and private.owns_zone_photo(name))
  with check (bucket_id = 'zone-photos' and private.owns_zone_photo(name));
