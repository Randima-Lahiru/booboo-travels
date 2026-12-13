-- New gallery category "guests": photos of the guide with guests.
-- Shown in the "Moments with our guests" section of the About page and in the gallery.
-- Only publish photos the guests in them have agreed to share.

alter table public.gallery_photos
  drop constraint if exists gallery_photos_category_check;

alter table public.gallery_photos
  add constraint gallery_photos_category_check
  check (category in ('heritage', 'hills', 'wildlife', 'coast', 'guests'));
