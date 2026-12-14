-- Run this entire script once in Supabase > SQL Editor.
create table if not exists public.site (
  id integer primary key,
  data jsonb not null
);

alter table public.site enable row level security;
grant select on public.site to anon, authenticated;
grant insert, update on public.site to authenticated;

drop policy if exists "site_public_read" on public.site;
create policy "site_public_read"
on public.site for select
to anon, authenticated
using (true);

drop policy if exists "site_admin_insert" on public.site;
create policy "site_admin_insert"
on public.site for insert
to authenticated
with check ((auth.jwt() ->> 'email') = 'admin@portfolio.example');

drop policy if exists "site_admin_update" on public.site;
create policy "site_admin_update"
on public.site for update
to authenticated
using ((auth.jwt() ->> 'email') = 'admin@portfolio.example')
with check ((auth.jwt() ->> 'email') = 'admin@portfolio.example');

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "media_admin_upload" on storage.objects;
create policy "media_admin_upload"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'media'
  and (auth.jwt() ->> 'email') = 'admin@portfolio.example'
);
