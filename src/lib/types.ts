/**
 * Row types that mirror supabase/migrations/*_init.sql.
 * Keep these in sync with the schema (or regenerate with `npm run db:types`
 * once the Supabase project is linked, then adapt imports).
 */

import type { Pages } from "./pages";
import type { Theme, ThemeFonts } from "./theme";

export type TourCategory = "culture" | "hills" | "wildlife" | "coast";
export type DestinationRegion = "cultural-triangle" | "kandy-centre" | "hills" | "wildlife" | "south-coast";
/** "guests" = the guide with guests (About page section). Publish only with the guests' consent. */
export type PhotoCategory = "heritage" | "hills" | "wildlife" | "coast" | "guests";
export type InquiryKind = "quick" | "tour" | "custom" | "contact";
export type InquiryStatus = "new" | "replied" | "booked" | "closed";
export type ReviewSource = "facebook" | "google" | "tripadvisor" | "email" | "in-person";

export type HomeSectionKey =
  | "trust"
  | "guide"
  | "tours"
  | "destinations"
  | "reasons"
  | "experiences"
  | "testimonials"
  | "gallery"
  | "faq"
  | "inquiry";

export interface SiteSettings {
  business_name: string;
  tagline: string;
  founded_year: number | null;
  logo_url: string | null;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  facebook_url: string;
  reply_hours: string;
  languages: string;
  licence_note: string;
  seo_title: string;
  seo_description: string;
}

export interface TrustItem {
  /** Shown as typed. Ignored when `auto` is set. */
  figure: string;
  label: string;
  /** Figure worked out from content at build time, animated on load. */
  auto?: "tour_count";
}

export interface Reason {
  title: string;
  text: string;
}

export interface HomeSection {
  key: HomeSectionKey;
  visible: boolean;
}

export interface Homepage {
  hero_eyebrow: string;
  hero_title: string;
  hero_text: string;
  hero_cta_label: string;
  hero_image_url: string | null;
  /** Optional background video (MP4/WebM); the image is its poster and fallback. */
  hero_video_url: string | null;
  hero_caption: string;
  trust_items: TrustItem[];
  guide_heading: string;
  guide_text: string;
  guide_image_url: string | null;
  guide_name: string;
  reasons: Reason[];
  sections: HomeSection[];
}

export interface ItineraryDay {
  title: string;
  description: string;
  overnight: string;
  meta: string;
}

export interface Photo {
  url: string;
  alt: string;
}

export interface LabelText {
  label: string;
  text: string;
}

export interface Tour {
  id?: string;
  slug: string;
  title: string;
  category: TourCategory;
  days: number;
  best_months: string;
  route: string;
  summary: string;
  overview: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  included: string[];
  excluded: string[];
  good_to_know: LabelText[];
  price_from_usd: number | null;
  price_note: string;
  cover_image_url: string | null;
  /** Optional banner video on the tour page; cover_image_url is its poster. */
  cover_video_url: string | null;
  gallery: Photo[];
  seo_title: string;
  seo_description: string;
  is_published: boolean;
  show_on_home: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface GuideItem {
  title: string;
  tag: string;
  text: string;
}

export interface Destination {
  id?: string;
  slug: string;
  name: string;
  region: DestinationRegion;
  summary: string;
  intro: string;
  best_months: string;
  best_month_numbers: number[];
  hero_image_url: string | null;
  /** Optional banner video; hero_image_url is its poster. */
  hero_video_url: string | null;
  facts: { label: string; value: string }[];
  things_to_do: GuideItem[];
  eat: GuideItem[];
  stay: GuideItem[];
  local_tip: string;
  travel_times: { from: string; time: string }[];
  seo_title: string;
  seo_description: string;
  is_published: boolean;
  show_on_home: boolean;
  sort_order: number;
}

export interface Experience {
  id?: string;
  title: string;
  description: string;
  season_label: string;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
}

export interface Testimonial {
  id?: string;
  quote: string;
  guest_name: string;
  guest_detail: string;
  /** Square-ish portrait; null shows the guest's initials. */
  guest_photo_url: string | null;
  source: ReviewSource;
  is_sample: boolean;
  is_published: boolean;
  show_on_home: boolean;
  sort_order: number;
}

export interface Faq {
  id?: string;
  question: string;
  answer: string;
  show_on_home: boolean;
  show_on_contact: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface GalleryPhoto {
  id?: string;
  image_url: string;
  caption: string;
  place: string;
  category: PhotoCategory;
  credit: string;
  is_published: boolean;
  show_on_home: boolean;
  sort_order: number;
}

/** Fields a visitor may send. Everything else is set by the database. */
export interface InquiryInput {
  kind: InquiryKind;
  name: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  tour_slug?: string | null;
  arrival_date?: string | null;
  dates_note?: string | null;
  nights?: number | null;
  adults?: number | null;
  children?: number | null;
  interests?: string[];
  places?: string[];
  pace?: string | null;
  stay_style?: string | null;
  budget_usd?: number | null;
  contact_method?: string | null;
  subject?: string | null;
  message?: string | null;
  source_page?: string | null;
}

export interface Inquiry extends Required<Pick<InquiryInput, "kind" | "name" | "email">>, Omit<InquiryInput, "kind" | "name" | "email"> {
  id: string;
  created_at: string;
  status: InquiryStatus;
  admin_note: string | null;
  updated_at: string;
}

export interface PageContentRow {
  key: string;
  content: Record<string, unknown>;
  updated_at?: string;
}

export interface ThemeRow {
  colors: Record<string, string>;
  fonts: Partial<ThemeFonts>;
  updated_at?: string;
}

export interface AdminSettings {
  notify_email: string;
  notify_enabled: boolean;
}

export interface SiteContent {
  /** Colours and fonts, defaults filled in (src/lib/theme.ts). */
  theme: Theme;
  /** Copy for every page, defaults filled in (src/lib/pages.ts). */
  pages: Pages;
  settings: SiteSettings;
  homepage: Homepage;
  tours: Tour[];
  destinations: Destination[];
  experiences: Experience[];
  testimonials: Testimonial[];
  faqs: Faq[];
  gallery: GalleryPhoto[];
}

export const TOUR_CATEGORY_LABELS: Record<TourCategory, string> = {
  culture: "Culture",
  hills: "Hill country",
  wildlife: "Wildlife",
  coast: "Coast",
};

export const REGION_LABELS: Record<DestinationRegion, string> = {
  "cultural-triangle": "Cultural Triangle",
  "kandy-centre": "Kandy & centre",
  hills: "Hill country",
  wildlife: "Wildlife parks",
  "south-coast": "South coast",
};

export const PHOTO_CATEGORY_LABELS: Record<PhotoCategory, string> = {
  heritage: "Heritage",
  hills: "Hill country",
  wildlife: "Wildlife",
  coast: "Coast",
  guests: "With our guests",
};
