-- Admin-managed styling and page copy.
--
-- theme (single row): colour tokens and font choices for the public site.
--   colors: {"ink": "#0d3b40", "heading": "#0d3b40", ...}  (only #rrggbb values are used)
--   fonts:  {"display": "bodoni-moda", "body": "jost"}       (ids from src/lib/theme.ts)
--   Missing keys fall back to the defaults in src/lib/theme.ts.
--
-- page_content (one row per page/area): headings, labels, hero images, SEO text
--   that used to be hard-coded. Keys and defaults live in src/lib/pages.ts;
--   a missing row or field falls back to the default.

create table public.theme (
  id          smallint primary key default 1 check (id = 1),
  colors      jsonb not null default '{}'::jsonb check (jsonb_typeof(colors) = 'object'),
  fonts       jsonb not null default '{}'::jsonb check (jsonb_typeof(fonts) = 'object'),
  updated_at  timestamptz not null default now()
);

create table public.page_content (
  key         text primary key check (key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  content     jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  updated_at  timestamptz not null default now()
);

create trigger theme_updated        before update on public.theme        for each row execute function public.set_updated_at();
create trigger page_content_updated before update on public.page_content for each row execute function public.set_updated_at();

alter table public.theme        enable row level security;
alter table public.page_content enable row level security;

create policy "public read theme" on public.theme for select to anon, authenticated using (true);
create policy "admins update theme" on public.theme for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read page content" on public.page_content for select to anon, authenticated using (true);
create policy "admins insert page content" on public.page_content for insert to authenticated
  with check ((select public.is_admin()));
create policy "admins update page content" on public.page_content for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete page content" on public.page_content for delete to authenticated
  using ((select public.is_admin()));

grant select on public.theme, public.page_content to anon, authenticated;
grant update on public.theme to authenticated;
grant insert, update, delete on public.page_content to authenticated;

insert into public.theme (id) values (1) on conflict do nothing;

-- Media library in the admin lists uploaded photos (Storage list needs SELECT).
-- The bucket is public, so visitors load photos by URL without this policy.
create policy "admins list media" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
