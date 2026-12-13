/**
 * Editable copy for every page and shared area of the public site
 * (stored in public.page_content, one row per key).
 *
 * These defaults are what the site shows until the admin changes a field;
 * a missing row, a missing field or a value of the wrong type falls back to them.
 * Client-safe (no seed import): used by the build, the admin and the preview.
 *
 * In titles, wrap words in _underscores_ to show them in italics.
 * PLACEHOLDER values must be replaced before launch.
 */

export interface NavLink {
  label: string;
  href: string;
  visible: boolean;
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface TitleText {
  title: string;
  text: string;
}

export interface TimelineItem {
  year: string;
  title: string;
  text: string;
}

const pageSeo = (seo_title: string, seo_description: string) => ({ seo_title, seo_description });

export const PAGE_DEFAULTS = {
  layout: {
    brand_subtitle: "Private tours · Kandy",
    header_cta_label: "Plan my journey",
    nav: [
      { label: "Home", href: "/", visible: true },
      { label: "About", href: "/about/", visible: true },
      { label: "Tours", href: "/tours/", visible: true },
      { label: "Destinations", href: "/destinations/", visible: true },
      { label: "Custom tour", href: "/custom-tour/", visible: true },
      { label: "Gallery", href: "/gallery/", visible: true },
      { label: "Contact", href: "/contact/", visible: true },
    ] as NavLink[],
    footer_explore_heading: "Explore",
    footer_explore_links: [
      { label: "Tour packages", href: "/tours/" },
      { label: "Destinations", href: "/destinations/" },
      { label: "Custom tour request", href: "/custom-tour/" },
      { label: "Photo gallery", href: "/gallery/" },
    ] as LinkItem[],
    footer_company_heading: "",
    footer_company_links: [
      { label: "About us", href: "/about/" },
      { label: "Contact", href: "/contact/" },
    ] as LinkItem[],
    footer_contact_heading: "Contact",
    footer_credit: "Some photos: Wikimedia Commons contributors (CC BY / CC BY-SA)",
    whatsapp_status: "Usually replies within an hour",
    whatsapp_greeting: "Ayubowan! Tell us your travel dates and what you'd love to see, and we'll suggest a route.",
    whatsapp_button_label: "Chat on WhatsApp",
    whatsapp_prefill: "Hi! I'd like to plan a trip to Sri Lanka.",
  },

  home: {
    hero_secondary_label: "View signature tours",
    trust_note: "Figures marked * are placeholders to confirm before launch.",
    guide_eyebrow: "Meet your guide",
    guide_button_label: "Read my story",
    tours_eyebrow: "Signature journeys",
    tours_title: "Itineraries to begin from, then make your own.",
    tours_button_label: "All tour packages",
    destinations_eyebrow: "Destinations",
    destinations_title: "An island of eight World Heritage Sites.",
    destinations_button_label: "All destinations",
    reasons_eyebrow: "Why travel with us",
    reasons_title: "The difference of a single, trusted guide.",
    experiences_eyebrow: "Only in Sri Lanka",
    experiences_title: "Moments we arrange that no brochure can.",
    testimonials_eyebrow: "Guest words",
    testimonials_title: "What our guests say",
    gallery_eyebrow: "From the road",
    gallery_title: "Photo journal",
    gallery_button_label: "Open the gallery",
    faq_eyebrow: "Before you go",
    faq_title: "Questions guests ask",
    faq_text: "Something else on your mind? Message us directly and you'll hear back within a day.",
    inquiry_image: "/media/adams-peak.jpg",
    inquiry_image_alt: "Dawn light over the valleys seen from Adam's Peak",
    inquiry_caption: "Sri Pada · 2,243 m · sunrise",
    inquiry_title: "Tell us how you'd like to feel. We'll draw the route.",
    inquiry_eyebrow: "Private journey inquiry",
  },

  about: {
    hero_image: "/media/kandy-temple.jpg",
    hero_video: "",
    hero_image_alt: "The Temple of the Sacred Tooth Relic beside Kandy Lake",
    hero_title: "A Kandy business built on _one guide's word._",
    hero_text: "BooBoo Travels has hosted private travellers from Kandy since 2023. One guide plans every route, drives every mile and answers every message.",
    story_eyebrow: "Our story",
    story_title: "",
    story_text: "",
    story_image: "",
    story_button_label: "Plan a trip with us",
    values_eyebrow: "What we believe",
    values_title: "",
    values: [] as TitleText[],
    timeline_eyebrow: "Our journey",
    timeline_title: "",
    timeline: [] as TimelineItem[],
    guests_eyebrow: "Moments with our guests",
    guests_title: "On the road, _together._",
    guests_text: "Shared lunches, early starts and summit sunrises: a few of the people we have had the pleasure of travelling with.",
    guests_button_label: "See the full gallery",
    credentials_eyebrow: "Credentials",
    credentials_licence_label: "Guide licence",
    credentials_languages_label: "Languages",
    credentials_based_label: "Based in",
    credentials_replies_label: "Replies",
    ...pageSeo("About us", "A private tour business from Kandy, built on one guide's word."),
  },

  tours: {
    hero_image: "/media/nine-arch-bridge.jpg",
    hero_video: "",
    hero_image_alt: "The Nine Arch Bridge near Ella in green hill country",
    hero_title: "Tour packages",
    hero_text: "Private itineraries from a single day in Kandy to ten days around the island. Every one can be changed to suit you.",
    count_label: "tours",
    card_from_label: "From",
    card_per_person: "pp",
    card_view_label: "View itinerary",
    cta_eyebrow: "Not quite right?",
    cta_title: "Most guests end up with a route of their own.",
    cta_button_label: "Design a custom tour",
    ...pageSeo("Tour packages", "Private Sri Lanka itineraries from a day in Kandy to ten days around the island."),
  },

  "tour-detail": {
    duration_label: "Duration",
    style_label: "Style",
    style_value: "Private",
    best_time_label: "Best time",
    from_label: "From",
    per_person: "pp",
    overview_label: "Overview",
    itinerary_eyebrow: "Day by day",
    itinerary_title: "Itinerary",
    day_label: "Day",
    overnight_label: "Overnight:",
    included_title: "Included",
    excluded_title: "Not included",
    good_to_know_title: "Good to know",
    photos_title: "Photos",
    sidebar_eyebrow: "Private tour · from",
    request_button_label: "Request this tour",
    message_placeholder: "Dates, number of travellers, anything you'd change.",
    change_link_label: "Change this itinerary",
  },

  destinations: {
    hero_image: "/media/galle-fort.jpg",
    hero_video: "",
    hero_image_alt: "Galle Fort lighthouse and ramparts above the sea",
    hero_title: "Destinations",
    hero_text: "From coral beaches to cloud forest in a single day's drive. These are the places we know best, and when to see them.",
    ...pageSeo("Destinations", "From coral beaches to cloud forest: the places we know best in Sri Lanka, and when to go."),
  },

  "destination-detail": {
    why_go_label: "Why go",
    local_tip_label: "Local tip",
    travel_times_title: "Getting there",
    related_title: "Tours that visit {name}",
    related_button_label: "All tours",
    best_prefix: "Best",
  },

  "custom-tour": {
    hero_image: "/media/adams-peak.jpg",
    hero_video: "",
    hero_image_alt: "Dawn light over the valleys seen from Adam's Peak",
    hero_title: "Design your own journey",
    hero_text: "Tell us what you'd love to see. We'll reply within a day with a draft route and an itemised price.",
    submit_label: "Send my request",
    message_placeholder: "Our honeymoon. We'd love one splurge night and a cooking class.",
    ...pageSeo("Custom tour request", "Design your own private Sri Lanka journey. A draft route and itemised price within a day."),
  },

  gallery: {
    hero_image: "/media/secret-beach.jpg",
    hero_video: "",
    hero_image_alt: "Secret Beach near Mirissa",
    hero_title: "Photo gallery",
    hero_text: "Moments from the road: temples at dawn, tea country in the mist and long evenings on the south coast.",
    credit_prefix: "Photo:",
    facebook_button_label: "More photos on Facebook",
    ...pageSeo("Photo gallery", "Moments from the road around Sri Lanka."),
  },

  contact: {
    hero_image: "/media/haputale-fog.jpg",
    hero_video: "",
    hero_image_alt: "Mist over a tea estate in Haputale",
    hero_title: "Say ayubowan.",
    hero_text: "Questions, dates, a half-formed idea. You'll hear back from a real person in Kandy, usually within the hour.",
    whatsapp_label: "WhatsApp",
    email_label: "Email",
    phone_label: "Phone",
    facebook_label: "Facebook",
    open_label: "Open",
    form_eyebrow: "Send a message",
    form_title: "How can we help?",
    submit_label: "Send message",
    message_placeholder: "We land in Colombo on 14 February and have 9 days. Is the Classic Island Circle possible?",
    based_label: "Based in",
    hours_label: "Hours",
    languages_label: "Languages",
    faq_title: "Before you write",
    ...pageSeo("Contact", "WhatsApp, email or a message. You'll hear back from a real person in Kandy."),
  },

  forms: {
    name_label: "Full name",
    email_label: "Email",
    arrival_label: "Arrival date",
    length_label: "Length of stay",
    length_options: ["Up to 6 nights", "7–9 nights", "10–14 nights", "15+ nights", "Not sure yet"] as string[],
    interests_label: "Interests",
    interests: ["Culture", "Tea country", "Wildlife", "Beaches", "Food", "Trekking", "Wellness"] as string[],
    message_label: "Anything we should know?",
    message_placeholder: "Celebrating an anniversary, love food and slow mornings, no long hikes.",
    submit_label: "Send inquiry",
    sending_label: "Sending…",
    reply_note: "Reply within 24 hours · no payment needed",
    success_eyebrow: "Inquiry received",
    success_title: "Thank you. We'll reply within a day.",
    send_another_label: "Send another",
    error_message: "We couldn't send your message. Please try again, or contact us on WhatsApp.",
  },
};

export type Pages = typeof PAGE_DEFAULTS;
export type PageKey = keyof Pages;
export const PAGE_KEYS = Object.keys(PAGE_DEFAULTS) as PageKey[];

/** Pages with their own SEO title/description fields. */
export type SeoPageKey = { [K in PageKey]: Pages[K] extends { seo_title: string } ? K : never }[PageKey];

function sameShape(def: unknown, v: unknown): boolean {
  if (typeof def === "string") return typeof v === "string";
  if (typeof def === "boolean") return typeof v === "boolean";
  if (typeof def === "number") return typeof v === "number";
  if (Array.isArray(def)) return Array.isArray(v);
  return false;
}

/** Merges stored copy over the defaults, keeping only known fields of the right type. */
export function mergePage<K extends PageKey>(key: K, stored: unknown): Pages[K] {
  const def = PAGE_DEFAULTS[key] as Record<string, unknown>;
  const out: Record<string, unknown> = { ...def };
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    for (const [k, v] of Object.entries(stored as Record<string, unknown>)) {
      if (k in def && sameShape(def[k], v)) out[k] = v;
    }
  }
  return out as Pages[K];
}

export function mergePages(rows: { key: string; content: unknown }[]): Pages {
  const byKey = new Map(rows.map((r) => [r.key, r.content]));
  return Object.fromEntries(PAGE_KEYS.map((k) => [k, mergePage(k, byKey.get(k))])) as Pages;
}

/** Replaces {name}-style tokens. */
export function fillTokens(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
}
