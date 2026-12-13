-- BooBoo Travels — initial schema
-- Public site reads published content with the anon key at build time.
-- Admins (listed in public.admin_users) can read and write everything.
-- Visitors can only INSERT inquiries.

-- ─────────────────────────────────────────────────────────────
-- Helpers
-- ─────────────────────────────────────────────────────────────

create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);

-- True when the signed-in user is on the admin list.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a where a.user_id = (select auth.uid())
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- Site-wide settings (single row, public)
-- ─────────────────────────────────────────────────────────────

create table public.site_settings (
  id              smallint primary key default 1 check (id = 1),
  business_name   text not null default 'BooBoo Travels',
  tagline         text not null default '',
  founded_year    smallint,
  logo_url        text,
  whatsapp        text not null default '',
  phone           text not null default '',
  email           text not null default '',
  address         text not null default '',
  facebook_url    text not null default '',
  reply_hours     text not null default '',
  languages       text not null default '',
  licence_note    text not null default '',
  seo_title       text not null default '',
  seo_description text not null default '',
  updated_at      timestamptz not null default now()
);

-- Admin-only settings (never exposed to the public site).
create table public.admin_settings (
  id                  smallint primary key default 1 check (id = 1),
  notify_email        text not null default '',
  notify_enabled      boolean not null default true,
  updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Homepage (single row, public)
-- sections: ordered list of {key, visible}
-- trust_items: [{figure, label}]
-- reasons: [{title, text}]
-- ─────────────────────────────────────────────────────────────

create table public.homepage (
  id               smallint primary key default 1 check (id = 1),
  hero_eyebrow     text not null default '',
  hero_title       text not null default '',
  hero_text        text not null default '',
  hero_cta_label   text not null default 'Plan my journey',
  hero_image_url   text,
  hero_caption     text not null default '',
  trust_items      jsonb not null default '[]'::jsonb,
  guide_heading    text not null default '',
  guide_text       text not null default '',
  guide_image_url  text,
  guide_name       text not null default '',
  reasons          jsonb not null default '[]'::jsonb,
  sections         jsonb not null default '[]'::jsonb,
  updated_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Tours
-- itinerary: [{title, description, overnight, meta}]
-- gallery: [{url, alt}]
-- good_to_know: [{label, text}]
-- ─────────────────────────────────────────────────────────────

create table public.tours (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null,
  category         text not null check (category in ('culture', 'hills', 'wildlife', 'coast')),
  days             smallint not null check (days between 1 and 60),
  best_months      text not null default '',
  route            text not null default '',
  summary          text not null default '',
  overview         text not null default '',
  highlights       text[] not null default '{}',
  itinerary        jsonb not null default '[]'::jsonb,
  included         text[] not null default '{}',
  excluded         text[] not null default '{}',
  good_to_know     jsonb not null default '[]'::jsonb,
  price_from_usd   integer check (price_from_usd >= 0),
  price_note       text not null default '',
  cover_image_url  text,
  gallery          jsonb not null default '[]'::jsonb,
  seo_title        text not null default '',
  seo_description  text not null default '',
  is_published     boolean not null default false,
  show_on_home     boolean not null default false,
  is_featured      boolean not null default false,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Destinations
-- best_month_numbers: 1–12
-- facts: [{label, value}]; things_to_do / eat / stay: [{title, tag, text}]
-- travel_times: [{from, time}]
-- ─────────────────────────────────────────────────────────────

create table public.destinations (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                text not null,
  region              text not null check (region in ('cultural-triangle', 'kandy-centre', 'hills', 'wildlife', 'south-coast')),
  summary             text not null default '',
  intro               text not null default '',
  best_months         text not null default '',
  best_month_numbers  smallint[] not null default '{}',
  hero_image_url      text,
  facts               jsonb not null default '[]'::jsonb,
  things_to_do        jsonb not null default '[]'::jsonb,
  eat                 jsonb not null default '[]'::jsonb,
  stay                jsonb not null default '[]'::jsonb,
  local_tip           text not null default '',
  travel_times        jsonb not null default '[]'::jsonb,
  seo_title           text not null default '',
  seo_description     text not null default '',
  is_published        boolean not null default false,
  show_on_home        boolean not null default false,
  sort_order          integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Smaller content types
-- ─────────────────────────────────────────────────────────────

create table public.experiences (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text not null default '',
  season_label  text not null default '',
  image_url     text,
  is_published  boolean not null default true,
  sort_order    integer not null default 0,
  updated_at    timestamptz not null default now()
);

create table public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  quote         text not null,
  guest_name    text not null,
  guest_detail  text not null default '',
  source        text not null default 'facebook' check (source in ('facebook', 'google', 'tripadvisor', 'email', 'in-person')),
  is_sample     boolean not null default false,
  is_published  boolean not null default false,
  show_on_home  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.faqs (
  id            uuid primary key default gen_random_uuid(),
  question      text not null,
  answer        text not null default '',
  show_on_home  boolean not null default true,
  show_on_contact boolean not null default false,
  is_published  boolean not null default true,
  sort_order    integer not null default 0,
  updated_at    timestamptz not null default now()
);

create table public.gallery_photos (
  id            uuid primary key default gen_random_uuid(),
  image_url     text not null,
  caption       text not null default '',
  place         text not null default '',
  category      text not null check (category in ('heritage', 'hills', 'wildlife', 'coast')),
  credit        text not null default '',
  is_published  boolean not null default true,
  show_on_home  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Inquiries (written by visitors, read by admins)
-- ─────────────────────────────────────────────────────────────

create table public.inquiries (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  kind            text not null check (kind in ('quick', 'tour', 'custom', 'contact')),
  name            text not null check (char_length(name) between 1 and 200),
  email           text not null check (char_length(email) between 3 and 320 and email like '%@%'),
  phone           text check (char_length(phone) <= 50),
  country         text check (char_length(country) <= 100),
  tour_slug       text check (char_length(tour_slug) <= 200),
  arrival_date    date,
  dates_note      text check (char_length(dates_note) <= 200),
  nights          smallint check (nights between 0 and 365),
  adults          smallint check (adults between 0 and 50),
  children        smallint check (children between 0 and 50),
  interests       text[] not null default '{}' check (cardinality(interests) <= 20),
  places          text[] not null default '{}' check (cardinality(places) <= 30),
  pace            text check (char_length(pace) <= 50),
  stay_style      text check (char_length(stay_style) <= 50),
  budget_usd      integer check (budget_usd between 0 and 1000000),
  contact_method  text check (char_length(contact_method) <= 50),
  subject         text check (char_length(subject) <= 200),
  message         text check (char_length(message) <= 5000),
  source_page     text check (char_length(source_page) <= 200),
  status          text not null default 'new' check (status in ('new', 'replied', 'booked', 'closed')),
  admin_note      text,
  updated_at      timestamptz not null default now()
);

create index inquiries_status_created_idx on public.inquiries (status, created_at desc);

-- Log of "Publish" button presses (site rebuilds).
create table public.publish_log (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  requested_by  uuid references auth.users (id) on delete set null,
  status        text not null check (status in ('requested', 'failed')),
  detail        text
);

-- ─────────────────────────────────────────────────────────────
-- updated_at triggers
-- ─────────────────────────────────────────────────────────────

create trigger site_settings_updated  before update on public.site_settings  for each row execute function public.set_updated_at();
create trigger admin_settings_updated before update on public.admin_settings for each row execute function public.set_updated_at();
create trigger homepage_updated       before update on public.homepage       for each row execute function public.set_updated_at();
create trigger tours_updated          before update on public.tours          for each row execute function public.set_updated_at();
create trigger destinations_updated   before update on public.destinations   for each row execute function public.set_updated_at();
create trigger experiences_updated    before update on public.experiences    for each row execute function public.set_updated_at();
create trigger testimonials_updated   before update on public.testimonials   for each row execute function public.set_updated_at();
create trigger faqs_updated           before update on public.faqs           for each row execute function public.set_updated_at();
create trigger gallery_updated        before update on public.gallery_photos for each row execute function public.set_updated_at();
create trigger inquiries_updated      before update on public.inquiries      for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────

alter table public.admin_users    enable row level security;
alter table public.site_settings  enable row level security;
alter table public.admin_settings enable row level security;
alter table public.homepage       enable row level security;
alter table public.tours          enable row level security;
alter table public.destinations   enable row level security;
alter table public.experiences    enable row level security;
alter table public.testimonials   enable row level security;
alter table public.faqs           enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.inquiries      enable row level security;
alter table public.publish_log    enable row level security;

-- Admin list: admins can see it; nobody edits it through the API
-- (add admins in the SQL editor, see README).
create policy "admins read admin list" on public.admin_users
  for select to authenticated using ((select public.is_admin()));

-- Public singletons
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admins update settings" on public.site_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read homepage" on public.homepage for select to anon, authenticated using (true);
create policy "admins update homepage" on public.homepage for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admins manage admin settings" on public.admin_settings for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Publishable content: anyone reads published rows, admins do everything.
create policy "public read published tours" on public.tours for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage tours" on public.tours for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read published destinations" on public.destinations for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage destinations" on public.destinations for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read published experiences" on public.experiences for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage experiences" on public.experiences for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read published testimonials" on public.testimonials for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage testimonials" on public.testimonials for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read published faqs" on public.faqs for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage faqs" on public.faqs for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "public read published photos" on public.gallery_photos for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "admins manage photos" on public.gallery_photos for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Inquiries: visitors may only create new ones; admins read and update.
create policy "visitors create inquiries" on public.inquiries
  for insert to anon, authenticated
  with check (status = 'new' and admin_note is null);
create policy "admins read inquiries" on public.inquiries for select to authenticated using ((select public.is_admin()));
create policy "admins update inquiries" on public.inquiries for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete inquiries" on public.inquiries for delete to authenticated using ((select public.is_admin()));

create policy "admins read publish log" on public.publish_log for select to authenticated using ((select public.is_admin()));

-- ─────────────────────────────────────────────────────────────
-- Explicit grants (works whether or not the project auto-exposes new tables)
-- ─────────────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.homepage, public.tours, public.destinations,
  public.experiences, public.testimonials, public.faqs, public.gallery_photos to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, insert, update, delete on public.tours, public.destinations, public.experiences,
  public.testimonials, public.faqs, public.gallery_photos, public.inquiries to authenticated;
grant update on public.site_settings, public.homepage to authenticated;
grant select, insert, update on public.admin_settings to authenticated;
grant select on public.admin_users, public.publish_log to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- Storage: public "media" bucket, admin-only writes
-- ─────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "admins upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admins update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "admins delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));

-- Singleton rows
insert into public.site_settings (id) values (1) on conflict do nothing;
insert into public.admin_settings (id) values (1) on conflict do nothing;
insert into public.homepage (id) values (1) on conflict do nothing;
