insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'well-wishes',
  'well-wishes',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.well_wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  message text not null check (char_length(btrim(message)) between 1 and 1200),
  image_url text not null check (image_url like '%/storage/v1/object/public/well-wishes/%'),
  created_at timestamptz not null default now()
);

alter table public.well_wishes enable row level security;

revoke all on table public.well_wishes from anon, authenticated;
grant select on table public.well_wishes to anon, authenticated;
grant insert (name, message, image_url) on table public.well_wishes to anon, authenticated;

drop policy if exists "Anyone can read well wishes" on public.well_wishes;
create policy "Anyone can read well wishes"
on public.well_wishes
for select
to anon, authenticated
using (true);

drop policy if exists "Visitors can post well wishes" on public.well_wishes;
create policy "Visitors can post well wishes"
on public.well_wishes
for insert
to anon, authenticated
with check (
  char_length(btrim(name)) between 1 and 80
  and char_length(btrim(message)) between 1 and 1200
  and image_url like '%/storage/v1/object/public/well-wishes/%'
);

drop policy if exists "Visitors can upload well wish photos" on storage.objects;
create policy "Visitors can upload well wish photos"
on storage.objects
for insert
to anon, authenticated
with check (
  bucket_id = 'well-wishes'
  and name ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$'
);
