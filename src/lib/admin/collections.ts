import type { CollectionConfig } from "@/components/admin/CollectionEditor";
import { PHOTO_CATEGORY_LABELS, REGION_LABELS, TOUR_CATEGORY_LABELS } from "@/lib/types";
import { area, check, image, list, section, select, strings, text, video, type FieldDef } from "./fields";

type Row = Record<string, unknown>;

const PUBLISHED = check("is_published", "Published", "Untick to hide it from the website without deleting it.");
const ON_HOME = (what: string) => check("show_on_home", "Show on the homepage", `Include in the homepage ${what} section.`);

const seo = (fallback: string): FieldDef[] => [
  text("seo_title", "Search title", `Shown in Google and the browser tab, including the business name. Empty = ${fallback}.`, { wide: true, maxLength: 70 }),
  area("seo_description", "Search description", "About 150 characters, shown under the title in Google. Empty = the summary.", 3),
];

function uniqueSlug(r: Row, others: Row[]): Record<string, string> {
  return others.some((o) => o.slug === r.slug) ? { slug: "Another item already uses this web address. Choose a different one." } : {};
}

const yes = (b: unknown) => b === true;

export const toursConfig: CollectionConfig = {
  table: "tours",
  title: "Tours",
  singular: "tour",
  description: "Tour packages on the Tours page, each with its own page. Featured tours are listed first; ticking “Show on the homepage” adds a tour to the homepage’s Signature tours section (up to 6).",
  links: [
    { label: "Tours page text", href: "/admin/pages/tours/" },
    { label: "Tour page labels", href: "/admin/pages/tour-detail/" },
  ],
  rowTitle: (r) => String(r.title ?? ""),
  rowSubtitle: (r) => `${r.days ?? "?"} days · ${TOUR_CATEGORY_LABELS[r.category as keyof typeof TOUR_CATEGORY_LABELS] ?? ""}${yes(r.is_featured) ? " · Featured" : ""}`,
  rowImage: (r) => r.cover_image_url as string | null,
  pagePath: (r) => `/tours/${r.slug}/`,
  validate: uniqueSlug,
  newRow: () => ({
    title: "",
    slug: "",
    category: "culture",
    days: 3,
    best_months: "",
    route: "",
    summary: "",
    overview: "",
    highlights: [],
    itinerary: [],
    included: [],
    excluded: [],
    good_to_know: [],
    price_from_usd: null,
    price_note: "",
    cover_image_url: null,
    cover_video_url: null,
    gallery: [],
    seo_title: "",
    seo_description: "",
    is_published: false,
    show_on_home: false,
    is_featured: false,
  }),
  sections: [
    section("details", "Details", "row", [
      text("title", "Tour name", undefined, { required: true, wide: true }),
      { key: "slug", label: "Web address", type: "slug", from: "title", required: true, help: "The end of the page address: /tours/<this>/. Changing it breaks old links." },
      select("category", "Type", TOUR_CATEGORY_LABELS),
      { key: "days", label: "Length (days)", type: "number", min: 1, max: 60, required: true },
      text("best_months", "Best time to go", "For example: December – April"),
      text("route", "Route", "Places in order, separated by · (shown above the title on cards)."),
      area("summary", "Short summary", "One sentence for cards and the top of the tour page.", 2),
      PUBLISHED,
      ON_HOME("Signature tours"),
      check("is_featured", "Featured", "Listed first on the Tours page."),
    ]),
    section("overview", "Overview", "row", [area("overview", "Overview", "Leave a blank line between paragraphs.", 6), strings("highlights", "Highlights", "Shown with ticks under the overview.", "Add highlight")]),
    section("itinerary", "Itinerary", "row", [
      list(
        "itinerary",
        "Day by day",
        "Day",
        [text("title", "Day title", undefined, { wide: true }), text("overnight", "Overnight in"), text("meta", "Details line", "For example: Drive ~3 h · Breakfast"), area("description", "Description", undefined, 3)],
        { itemTitle: (d, i) => `Day ${i + 1}${d.title ? `: ${d.title}` : ""}` },
      ),
    ]),
    section("inclusions", "Included", "row", [
      strings("included", "Included", undefined, "Add item"),
      strings("excluded", "Not included", undefined, "Add item"),
      list("good_to_know", "Good to know", "Note", [text("label", "Label", "For example: Pace"), text("text", "Text")], { itemTitle: (g) => String(g.label || "") }),
    ]),
    section("pricing", "Price", "row", [
      { key: "price_from_usd", label: "Price from (US$ per person)", type: "number", min: 0, nullable: true, help: "Leave empty to show “On request”." },
      text("price_note", "Price note", "For example: Per person, 2 travellers sharing · sample price"),
    ]),
    section("photos", "Photos", "row", [
      image("cover_image_url", "Cover photo", "Used on cards and as the tour page background. Landscape, at least 1600 px wide."),
      video("cover_video_url", "Banner video (tour page)"),
      list("gallery", "Photo strip", "Photo", [image("url", "Photo"), text("alt", "Description (alt text)", "What the photo shows, for screen readers.", { wide: true })], { itemTitle: (p) => String(p.alt || "") }),
    ]),
    section("seo", "SEO", "row", seo("the tour name")),
  ],
};

export const destinationsConfig: CollectionConfig = {
  table: "destinations",
  title: "Destinations",
  singular: "destination",
  description: "Places on the Destinations page, each with its own guide page. Ticking “Show on the homepage” adds it to the homepage Destinations section (up to 4).",
  links: [
    { label: "Destinations page text", href: "/admin/pages/destinations/" },
    { label: "Destination page labels", href: "/admin/pages/destination-detail/" },
  ],
  rowTitle: (r) => String(r.name ?? ""),
  rowSubtitle: (r) => REGION_LABELS[r.region as keyof typeof REGION_LABELS] ?? "",
  rowImage: (r) => r.hero_image_url as string | null,
  pagePath: (r) => `/destinations/${r.slug}/`,
  validate: uniqueSlug,
  newRow: () => ({
    name: "",
    slug: "",
    region: "kandy-centre",
    summary: "",
    intro: "",
    best_months: "",
    best_month_numbers: [],
    hero_image_url: null,
    hero_video_url: null,
    facts: [],
    things_to_do: [],
    eat: [],
    stay: [],
    local_tip: "",
    travel_times: [],
    seo_title: "",
    seo_description: "",
    is_published: false,
    show_on_home: false,
  }),
  sections: [
    section("details", "Details", "row", [
      text("name", "Name", undefined, { required: true }),
      { key: "slug", label: "Web address", type: "slug", from: "name", required: true, help: "The end of the page address: /destinations/<this>/." },
      select("region", "Region", REGION_LABELS),
      text("best_months", "Best months (label)", "Shown on cards, for example: Dec – Apr"),
      { key: "best_month_numbers", label: "Best months", type: "months", wide: true, help: "Used to suggest places by month." },
      area("summary", "Short summary", "One sentence for cards and the top of the page.", 2),
      PUBLISHED,
      ON_HOME("Destinations"),
    ]),
    section("intro", "Introduction", "row", [area("intro", "Why go", "Leave a blank line between paragraphs.", 6), area("local_tip", "Local tip", "Shown in a dark box. Leave empty to hide.", 3)]),
    section("hero", "Photo, video & facts", "row", [
      image("hero_image_url", "Main photo", "Used on cards and as the page background."),
      video("hero_video_url", "Banner video (destination page)"),
      list("facts", "Quick facts (over the photo)", "Fact", [text("label", "Label", "For example: Altitude"), text("value", "Value", "For example: 1,868 m")], { itemTitle: (f) => String(f.label || "") }),
    ]),
    section("guide", "Things to do, eat & stay", "row", [
      ...(["things_to_do", "eat", "stay"] as const).map((k) =>
        list(k, { things_to_do: "Things to do", eat: "Where to eat", stay: "Where to stay" }[k], "Item", [text("title", "Title"), text("tag", "Tag", "Short label, e.g. Morning"), area("text", "Text", undefined, 2)], {
          itemTitle: (x) => String(x.title || ""),
        }),
      ),
    ]),
    section("travel", "Getting there", "row", [list("travel_times", "Travel times", "Route", [text("from", "From", "For example: Kandy"), text("time", "Time", "For example: 2 h 30")], { itemTitle: (t) => String(t.from || "") })]),
    section("seo", "SEO", "row", seo("the destination name")),
  ],
};

export const experiencesConfig: CollectionConfig = {
  table: "experiences",
  title: "Experiences",
  singular: "experience",
  description: "The “Only in Sri Lanka” list on the homepage.",
  links: [{ label: "Homepage section text", href: "/admin/homepage/" }],
  rowTitle: (r) => String(r.title ?? ""),
  rowSubtitle: (r) => String(r.season_label ?? ""),
  rowImage: (r) => r.image_url as string | null,
  pagePath: () => "/",
  newRow: () => ({ title: "", description: "", season_label: "", image_url: null, is_published: true }),
  sections: [
    section("details", "Details", "row", [
      text("title", "Title", undefined, { required: true }),
      text("season_label", "Season", "For example: Jul – Oct"),
      area("description", "Description", undefined, 3),
      image("image_url", "Photo"),
      PUBLISHED,
    ]),
  ],
};

export const testimonialsConfig: CollectionConfig = {
  table: "testimonials",
  title: "Reviews",
  singular: "review",
  description: "Guest reviews in the homepage carousel. Only publish real reviews with the guest’s permission; sample reviews are labelled “Sample review” on the site.",
  rowTitle: (r) => String(r.guest_name ?? ""),
  rowSubtitle: (r) => String(r.guest_detail ?? ""),
  rowImage: (r) => r.guest_photo_url as string | null,
  pagePath: () => "/",
  newRow: () => ({ quote: "", guest_name: "", guest_detail: "", guest_photo_url: null, source: "facebook", is_sample: false, is_published: false, show_on_home: true }),
  sections: [
    section("details", "Review", "row", [
      area("quote", "Review text", "Without quotation marks.", 5),
      text("guest_name", "Guest name", "For example: Emma & James H.", { required: true }),
      text("guest_detail", "Detail line", "Country · tour, for example: United Kingdom · Classic Island Circle"),
      select("source", "Where the review came from", { facebook: "Facebook", google: "Google", tripadvisor: "Tripadvisor", email: "Email", "in-person": "In person" }),
      image("guest_photo_url", "Guest photo", "Optional, square. Without a photo the guest's initials are shown."),
      check("is_sample", "Sample review (placeholder)", "Shows a “Sample review” label. Untick only for real reviews."),
      PUBLISHED,
      ON_HOME("reviews"),
    ]),
  ],
};

export const faqsConfig: CollectionConfig = {
  table: "faqs",
  title: "FAQs",
  singular: "question",
  description: "Questions and answers on the homepage and the Contact page.",
  rowTitle: (r) => String(r.question ?? ""),
  rowSubtitle: (r) => [yes(r.show_on_contact) ? "Contact page" : ""].filter(Boolean).join(" · "),
  pagePath: (r) => (yes(r.show_on_home) ? "/" : "/contact/"),
  newRow: () => ({ question: "", answer: "", show_on_home: true, show_on_contact: false, is_published: true }),
  sections: [
    section("details", "Question", "row", [
      text("question", "Question", undefined, { required: true, wide: true }),
      area("answer", "Answer", undefined, 5),
      PUBLISHED,
      ON_HOME("FAQ"),
      check("show_on_contact", "Show on the Contact page", "Listed under “Before you write”."),
    ]),
  ],
};

export const galleryConfig: CollectionConfig = {
  table: "gallery_photos",
  title: "Gallery",
  singular: "photo",
  description: "Photos on the Gallery page. “Show on the homepage” adds a photo to the Photo journal (up to 7). Photos in “With our guests” also appear on the About page; only publish them with the guests’ permission.",
  links: [{ label: "Media library", href: "/admin/media/" }],
  rowTitle: (r) => String(r.caption || r.place || "Photo"),
  rowSubtitle: (r) => `${PHOTO_CATEGORY_LABELS[r.category as keyof typeof PHOTO_CATEGORY_LABELS] ?? ""}${r.place ? ` · ${r.place}` : ""}`,
  rowImage: (r) => r.image_url as string | null,
  pagePath: () => "/gallery/",
  newRow: () => ({ image_url: "", caption: "", place: "", category: "heritage", credit: "", is_published: true, show_on_home: false }),
  sections: [
    section("details", "Photo", "row", [
      { ...image("image_url", "Photo"), required: true },
      text("caption", "Caption", "Also used as the description for screen readers."),
      text("place", "Place"),
      select("category", "Category", PHOTO_CATEGORY_LABELS),
      text("credit", "Photo credit", "Required for photos you did not take, e.g. Wikimedia licences."),
      PUBLISHED,
      ON_HOME("Photo journal"),
    ]),
  ],
};
