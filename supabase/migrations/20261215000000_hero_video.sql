-- Banners (heroes) can show a background video as well as a photo.
-- The photo stays required for a good result: it is shown first, used as the
-- video's poster, and is what visitors see with reduced motion or data saver on.
-- Page banners keep their video URL in page_content (hero_video), no column needed.
-- Existing table-level grants and RLS policies cover the new columns.

alter table public.homepage     add column hero_video_url  text;
alter table public.tours        add column cover_video_url text;
alter table public.destinations add column hero_video_url  text;

-- Sample video bundled with the site (made from the prototype photos).
update public.homepage
set hero_video_url = '/media/hero-sample.mp4'
where id = 1 and hero_video_url is null;

-- Allow short MP4/WebM uploads (up to 20 MB) in the media bucket.
update storage.buckets
set file_size_limit = 20971520,
    allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'video/mp4', 'video/webm']
where id = 'media';
