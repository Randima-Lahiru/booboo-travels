-- Guest photo on reviews, shown in the top-left corner of each review card.
-- Null = the site shows the guest's initials instead.
-- Existing table-level grants and RLS policies cover the new column.

alter table public.testimonials
  add column guest_photo_url text;
