import type { PageKey } from "@/lib/pages";
import { ITALIC_HELP, area, check, image, list, section, strings, text, url, video, type EditorSection, type FieldDef } from "./fields";

type Row = Record<string, unknown>;

/* ── shared pieces ─────────────────────────────────────────── */

const C = "copy";

const heroSection = (description = "The photo or video banner at the top of the page."): EditorSection =>
  section(
    "hero",
    "Top banner",
    C,
    [
      image("hero_image", "Background photo", "Landscape, at least 1600 px wide. The text sits on the lower-left, so keep that area calm."),
      video("hero_video"),
      text("hero_image_alt", "Photo description (alt text)", "What the photo shows, for screen readers.", { wide: true }),
      text("hero_title", "Title", ITALIC_HELP, { wide: true, required: true }),
      area("hero_text", "Intro text", undefined, 3),
    ],
    { description },
  );

const seoSection: EditorSection = section(
  "seo",
  "SEO",
  C,
  [
    text("seo_title", "Search title", "Shown in Google and the browser tab. The business name is added after it.", { wide: true, maxLength: 70 }),
    area("seo_description", "Search description", "About 150 characters, shown under the title in Google.", 3),
  ],
  { description: "How this page appears in search results and when shared." },
);

/* ── pages ─────────────────────────────────────────────────── */

export interface PageSchema {
  key: PageKey;
  title: string;
  description: string;
  /** Page to preview ("_first" = the first tour/destination). */
  path: string;
  sections: EditorSection[];
}

export const PAGE_SCHEMAS: PageSchema[] = [
  {
    key: "about",
    title: "About page",
    description: "Your story, values, timeline, guest photos and credentials.",
    path: "/about/",
    sections: [
      heroSection(),
      section(
        "story",
        "Our story",
        C,
        [
          text("story_eyebrow", "Small label"),
          text("story_button_label", "Button label", "Links to the custom tour form. Empty = no button."),
          text("story_title", "Heading", `Empty = the homepage “Meet your guide” heading. ${ITALIC_HELP}`, { wide: true }),
          area("story_text", "Story", "Empty = the homepage guide text. Leave a blank line between paragraphs.", 8),
          image("story_image", "Portrait", "Empty = the homepage guide portrait."),
        ],
        { description: "The guide's story next to a portrait." },
      ),
      section(
        "values",
        "What we believe",
        C,
        [
          text("values_eyebrow", "Small label"),
          text("values_title", "Heading", ITALIC_HELP),
          list("values", "Values", "Value", [text("title", "Title", undefined, { wide: true }), area("text", "Text", undefined, 2)], { itemTitle: (v) => String(v.title || "") }),
        ],
        { description: "Shown only when at least one value is added." },
      ),
      section(
        "timeline",
        "Timeline",
        C,
        [
          text("timeline_eyebrow", "Small label"),
          text("timeline_title", "Heading", ITALIC_HELP),
          list("timeline", "Milestones", "Milestone", [text("year", "Year"), text("title", "Title"), area("text", "Text", undefined, 2)], { itemTitle: (t) => [t.year, t.title].filter(Boolean).join(" · ") }),
        ],
        { description: "Shown only when at least one milestone is added." },
      ),
      section(
        "guests",
        "Moments with our guests",
        C,
        [text("guests_eyebrow", "Small label"), text("guests_button_label", "Button label"), text("guests_title", "Heading", ITALIC_HELP, { wide: true }), area("guests_text", "Text", undefined, 2)],
        {
          description: "Photos come from the Gallery, category “With our guests”.",
          links: [{ label: "Gallery photos", href: "/admin/gallery/" }],
        },
      ),
      section(
        "credentials",
        "Credentials",
        C,
        [
          text("credentials_eyebrow", "Small label"),
          text("credentials_licence_label", "Licence label"),
          text("credentials_languages_label", "Languages label"),
          text("credentials_based_label", "Location label"),
          text("credentials_replies_label", "Reply hours label"),
        ],
        { description: "The values (licence, languages, address, reply hours) are edited in Settings.", links: [{ label: "Settings", href: "/admin/settings/" }] },
      ),
      seoSection,
    ],
  },
  {
    key: "tours",
    title: "Tours page",
    description: "The tour list page, its closing call to action and tour card labels.",
    path: "/tours/",
    sections: [
      heroSection(),
      section("list", "Tour list & cards", C, [
        text("count_label", "Count label", "Shown after the number of tours, e.g. “9 tours”."),
        text("card_from_label", "Card: price prefix", "For example: From"),
        text("card_per_person", "Card: per person", "For example: pp"),
        text("card_view_label", "Card: link label", "For example: View itinerary"),
      ], { links: [{ label: "Edit the tours", href: "/admin/tours/" }] }),
      section("cta", "Call to action", C, [text("cta_eyebrow", "Small label"), text("cta_button_label", "Button label"), text("cta_title", "Heading", ITALIC_HELP, { wide: true })], {
        description: "The band at the bottom of the page. Empty heading and button = hidden.",
      }),
      seoSection,
    ],
  },
  {
    key: "tour-detail",
    title: "Tour pages",
    description: "Labels used on every tour's own page. The tours themselves are edited under Tours.",
    path: "/tours/_first/",
    sections: [
      section("facts", "Facts over the photo", C, [
        text("duration_label", "Duration label"),
        text("style_label", "Style label"),
        text("style_value", "Style value"),
        text("best_time_label", "Best time label"),
        text("from_label", "Price label"),
        text("per_person", "Per person", "For example: pp"),
      ]),
      section("content", "Page sections", C, [
        text("overview_label", "Overview label"),
        text("itinerary_eyebrow", "Itinerary small label"),
        text("itinerary_title", "Itinerary heading"),
        text("day_label", "Day label", "For example: Day"),
        text("overnight_label", "Overnight label"),
        text("included_title", "Included heading"),
        text("excluded_title", "Not included heading"),
        text("good_to_know_title", "Good to know heading"),
        text("photos_title", "Photos heading"),
      ]),
      section("sidebar", "Request panel", C, [
        text("sidebar_eyebrow", "Small label above the price"),
        text("request_button_label", "Button label"),
        text("change_link_label", "Link below the form", "Links to the custom tour form. Empty = hidden."),
        text("message_placeholder", "Message example text", undefined, { wide: true }),
      ]),
    ],
  },
  {
    key: "destinations",
    title: "Destinations page",
    description: "The destination list page.",
    path: "/destinations/",
    sections: [heroSection(), seoSection],
  },
  {
    key: "destination-detail",
    title: "Destination pages",
    description: "Labels used on every destination's own page. The places themselves are edited under Destinations.",
    path: "/destinations/_first/",
    sections: [
      section("labels", "Labels", C, [
        text("why_go_label", "Introduction label"),
        text("local_tip_label", "Local tip label"),
        text("travel_times_title", "Travel times heading"),
        text("best_prefix", "Card: best-months prefix", "For example: Best"),
        text("related_title", "Related tours heading", "{name} is replaced with the destination name."),
        text("related_button_label", "Related tours button"),
      ]),
    ],
  },
  {
    key: "custom-tour",
    title: "Custom tour page",
    description: "The custom tour request page.",
    path: "/custom-tour/",
    sections: [
      heroSection(),
      section("form", "Request form", C, [text("submit_label", "Button label"), text("message_placeholder", "Message example text", undefined, { wide: true })], {
        description: "Field labels are shared by all forms.",
        links: [{ label: "Form labels", href: "/admin/pages/forms/" }],
      }),
      seoSection,
    ],
  },
  {
    key: "gallery",
    title: "Gallery page",
    description: "The photo gallery page.",
    path: "/gallery/",
    sections: [
      heroSection(),
      section("labels", "Labels", C, [text("credit_prefix", "Credit prefix", "For example: Photo:"), text("facebook_button_label", "Facebook button", "Shown when a Facebook page is set in Settings.")], {
        links: [{ label: "Gallery photos", href: "/admin/gallery/" }],
      }),
      seoSection,
    ],
  },
  {
    key: "contact",
    title: "Contact page",
    description: "Contact details, message form and FAQs.",
    path: "/contact/",
    sections: [
      heroSection(),
      section(
        "channels",
        "Contact options",
        C,
        [text("whatsapp_label", "WhatsApp label"), text("email_label", "Email label"), text("phone_label", "Phone label"), text("facebook_label", "Facebook label"), text("open_label", "Link label", "For example: Open")],
        { description: "The numbers and addresses come from Settings. Clear a label to hide that option.", links: [{ label: "Settings", href: "/admin/settings/" }] },
      ),
      section("form", "Message form", C, [
        text("form_eyebrow", "Small label"),
        text("submit_label", "Button label"),
        text("form_title", "Heading", ITALIC_HELP, { wide: true }),
        text("message_placeholder", "Message example text", undefined, { wide: true }),
        text("based_label", "Location label"),
        text("hours_label", "Hours label"),
        text("languages_label", "Languages label"),
      ]),
      section("faq", "FAQs", C, [text("faq_title", "Heading", ITALIC_HELP)], {
        description: "Questions ticked “Show on the Contact page”.",
        links: [{ label: "Edit FAQs", href: "/admin/faqs/" }],
      }),
      seoSection,
    ],
  },
  {
    key: "layout",
    title: "Header, menu & footer",
    description: "Shown on every page: the menu, footer links and the WhatsApp chat bubble.",
    path: "/",
    sections: [
      section(
        "header",
        "Header & menu",
        C,
        [
          text("brand_subtitle", "Line under the business name"),
          text("header_cta_label", "Header button", "Links to the custom tour form. Empty = hidden."),
          list(
            "nav",
            "Menu",
            "Link",
            [text("label", "Label"), url("href", "Link", "A page such as /tours/ or a full https:// address."), check("visible", "Show in the menu")] as FieldDef[],
            { itemTitle: (n: Row) => `${n.label || "Link"}${n.visible === false ? " (hidden)" : ""}`, newItem: () => ({ label: "", href: "/", visible: true }) },
          ),
        ],
        { description: "Business name and logo are edited in Settings.", links: [{ label: "Settings", href: "/admin/settings/" }] },
      ),
      section("footer", "Footer", C, [
        text("footer_explore_heading", "First column heading"),
        text("footer_company_heading", "Second column heading", "Empty = the business name."),
        list("footer_explore_links", "First column links", "Link", [text("label", "Label"), url("href", "Link")], { itemTitle: (l: Row) => String(l.label || "") }),
        list("footer_company_links", "Second column links", "Link", [text("label", "Label"), url("href", "Link")], { itemTitle: (l: Row) => String(l.label || "") }),
        text("footer_contact_heading", "Contact column heading"),
        text("footer_credit", "Small print", "For example, photo credits.", { wide: true }),
      ]),
      section("whatsapp", "WhatsApp chat", C, [
        text("whatsapp_status", "Status line", "Under the business name in the chat bubble."),
        text("whatsapp_button_label", "Button label"),
        area("whatsapp_greeting", "Greeting", undefined, 2),
        area("whatsapp_prefill", "Message pre-filled in WhatsApp", undefined, 2),
      ], { description: "The WhatsApp number is edited in Settings." }),
    ],
  },
  {
    key: "forms",
    title: "Inquiry forms",
    description: "Labels and messages shared by every inquiry form on the site.",
    path: "/custom-tour/",
    sections: [
      section("fields", "Field labels", C, [
        text("name_label", "Name"),
        text("email_label", "Email"),
        text("arrival_label", "Arrival date"),
        text("length_label", "Length of stay"),
        strings("length_options", "Length of stay options", "The second option is selected by default.", "Add option"),
        text("interests_label", "Interests"),
        strings("interests", "Interest choices", "Shown as buttons on the homepage and custom tour forms. Remove all to hide.", "Add interest"),
        text("message_label", "Message"),
        text("message_placeholder", "Default message example", undefined, { wide: true }),
      ]),
      section("messages", "Buttons & messages", C, [
        text("submit_label", "Default button label"),
        text("sending_label", "While sending"),
        text("reply_note", "Note next to the button", undefined, { wide: true }),
        text("success_eyebrow", "After sending: small label"),
        text("send_another_label", "After sending: button"),
        text("success_title", "After sending: message", undefined, { wide: true }),
        area("error_message", "Error message", "Shown if the message could not be sent.", 2),
      ]),
    ],
  },
];

export const pageSchema = (key: string) => PAGE_SCHEMAS.find((p) => p.key === key);

/* ── homepage (homepage row + homepage copy) ───────────────── */

export const HOME_SECTION_LABELS: Record<string, string> = {
  trust: "Figures strip",
  guide: "Meet your guide",
  tours: "Signature tours",
  destinations: "Destinations",
  reasons: "Why travel with us",
  experiences: "Experiences",
  testimonials: "Guest reviews",
  gallery: "Photo journal",
  faq: "FAQs",
  inquiry: "Inquiry form",
};

const H = "homepage";

export const HOMEPAGE_SECTIONS: EditorSection[] = [
  section(
    "order",
    "Section order & visibility",
    H,
    [
      list("sections", "Homepage sections (top to bottom, after the banner)", "Section", [check("visible", "Show this section")], {
        fixed: true,
        itemTitle: (s: Row) => `${HOME_SECTION_LABELS[String(s.key)] ?? s.key}${s.visible === false ? " (hidden)" : ""}`,
      }),
    ],
    { description: "Move sections up or down and hide the ones you don't need. The top banner always comes first." },
  ),
  {
    id: "hero",
    title: "Top banner",
    anchor: "home-hero",
    description: "The full-screen photo or video at the top of the homepage.",
    parts: [
      {
        source: H,
        fields: [
          image("hero_image_url", "Background photo", "Landscape, at least 2000 px wide. Also the video's first frame and fallback."),
          video("hero_video_url"),
          text("hero_eyebrow", "Small label", "The line above the title."),
          text("hero_caption", "Photo caption", "Bottom of the banner, for example the place and time."),
          text("hero_title", "Title", ITALIC_HELP, { wide: true, required: true }),
          area("hero_text", "Intro text", undefined, 3),
          text("hero_cta_label", "Main button", "Links to the custom tour form."),
        ],
      },
      { source: C, fields: [text("hero_secondary_label", "Second button", "Links to the Tours page. Empty = hidden.")] },
    ],
  },
  {
    id: "trust",
    title: "Figures strip",
    anchor: "home-trust",
    description: "Four short figures under the banner. Mark unconfirmed figures with * so a placeholder note is shown.",
    parts: [
      {
        source: H,
        fields: [
          list(
            "trust_items",
            "Figures",
            "Figure",
            [
              text("figure", "Figure", "For example: Since 2023. Ignored when automatic."),
              text("label", "Label"),
              {
                key: "auto",
                label: "Figure type",
                type: "select",
                options: [
                  { value: "", label: "Typed figure" },
                  { value: "tour_count", label: "Number of published tours (automatic)" },
                ],
              },
            ],
            { itemTitle: (t: Row) => String(t.label || ""), newItem: () => ({ figure: "", label: "", auto: "" }) },
          ),
        ],
      },
      { source: C, fields: [text("trust_note", "Placeholder note", "Shown when a figure contains *.", { wide: true })] },
    ],
  },
  {
    id: "guide",
    title: "Meet your guide",
    anchor: "home-guide",
    parts: [
      { source: C, fields: [text("guide_eyebrow", "Small label"), text("guide_button_label", "Button label", "Links to the About page.")] },
      {
        source: H,
        fields: [
          text("guide_name", "Guide name", "Shown as a signature. PLACEHOLDER until confirmed."),
          text("guide_heading", "Heading", ITALIC_HELP, { wide: true }),
          area("guide_text", "Text", "Leave a blank line between paragraphs.", 7),
          image("guide_image_url", "Portrait", "Portrait (4:5)."),
        ],
      },
    ],
  },
  section("tours", "Signature tours", C, [text("tours_eyebrow", "Small label"), text("tours_button_label", "Button label"), text("tours_title", "Heading", ITALIC_HELP, { wide: true })], {
    anchor: "home-tours",
    description: "Shows up to 6 published tours ticked “Show on the homepage”.",
    links: [{ label: "Choose tours", href: "/admin/tours/" }],
  }),
  section("destinations", "Destinations", C, [text("destinations_eyebrow", "Small label"), text("destinations_button_label", "Button label"), text("destinations_title", "Heading", ITALIC_HELP, { wide: true })], {
    anchor: "home-destinations",
    description: "Shows up to 4 published destinations ticked “Show on the homepage”.",
    links: [{ label: "Choose destinations", href: "/admin/destinations/" }],
  }),
  {
    id: "reasons",
    title: "Why travel with us",
    anchor: "home-reasons",
    description: "The dark band with reasons to book.",
    parts: [
      { source: C, fields: [text("reasons_eyebrow", "Small label"), text("reasons_title", "Heading", ITALIC_HELP)] },
      { source: H, fields: [list("reasons", "Reasons", "Reason", [text("title", "Title", undefined, { wide: true }), area("text", "Text", undefined, 2)], { itemTitle: (r: Row) => String(r.title || "") })] },
    ],
  },
  section("experiences", "Experiences", C, [text("experiences_eyebrow", "Small label"), text("experiences_title", "Heading", ITALIC_HELP)], {
    anchor: "home-experiences",
    links: [{ label: "Edit experiences", href: "/admin/experiences/" }],
  }),
  section("testimonials", "Guest reviews", C, [text("testimonials_eyebrow", "Small label"), text("testimonials_title", "Heading", ITALIC_HELP)], {
    anchor: "home-testimonials",
    links: [{ label: "Edit reviews", href: "/admin/reviews/" }],
  }),
  section("gallery", "Photo journal", C, [text("gallery_eyebrow", "Small label"), text("gallery_button_label", "Button label"), text("gallery_title", "Heading", ITALIC_HELP, { wide: true })], {
    anchor: "home-gallery",
    description: "Shows up to 7 gallery photos ticked “Show on the homepage”.",
    links: [{ label: "Choose photos", href: "/admin/gallery/" }],
  }),
  section("faq", "FAQs", C, [text("faq_eyebrow", "Small label"), text("faq_title", "Heading", ITALIC_HELP), area("faq_text", "Text", undefined, 2)], {
    anchor: "home-faq",
    links: [{ label: "Edit FAQs", href: "/admin/faqs/" }],
  }),
  section(
    "inquiry",
    "Inquiry form",
    C,
    [
      image("inquiry_image", "Photo"),
      text("inquiry_image_alt", "Photo description (alt text)", undefined, { wide: true }),
      text("inquiry_caption", "Caption over the photo"),
      text("inquiry_eyebrow", "Small label above the form", "The business name is added after it."),
      text("inquiry_title", "Heading over the photo", ITALIC_HELP, { wide: true }),
    ],
    { anchor: "inquire", links: [{ label: "Form labels", href: "/admin/pages/forms/" }] },
  ),
];

/* ── settings (site_settings + admin_settings) ─────────────── */

export const SETTINGS_SECTIONS: EditorSection[] = [
  section("business", "Business", "settings", [
    text("business_name", "Business name", undefined, { required: true }),
    { key: "founded_year", label: "Founded (year)", type: "number", min: 1900, max: 2100, nullable: true, help: "Shown as “Since …”. Empty = hidden." },
    text("tagline", "Tagline", "Shown in the footer.", { wide: true }),
    image("logo_url", "Logo", "Round badge, at least 240 × 240 px."),
  ]),
  section(
    "contact",
    "Contact details",
    "settings",
    [
      text("whatsapp", "WhatsApp number", "With country code, e.g. +94 77 123 4567. PLACEHOLDER until confirmed."),
      text("phone", "Phone"),
      { key: "email", label: "Email", type: "email" },
      url("facebook_url", "Facebook page", "Full https:// address."),
      text("address", "Based in", "For example: Kandy, Sri Lanka"),
      text("reply_hours", "Reply hours"),
      text("languages", "Languages"),
      text("licence_note", "Guide licence", "PLACEHOLDER until the licence number is confirmed.", { wide: true }),
    ],
    { description: "Used in the footer, Contact page, About page and WhatsApp button." },
  ),
  section(
    "seo",
    "Search & sharing",
    "settings",
    [
      text("seo_title", "Homepage search title", "Also the default for pages without their own.", { wide: true, maxLength: 70 }),
      area("seo_description", "Homepage search description", "About 150 characters.", 3),
    ],
    { description: "How the homepage appears in Google and when shared on social media." },
  ),
  section(
    "notifications",
    "Inquiry emails",
    "admin",
    [
      { key: "notify_email", label: "Send new inquiries to", type: "email", help: "Private: never shown on the website." },
      check("notify_enabled", "Email me about new inquiries", "Needs the notify-inquiry function set up (README, phase 4.4)."),
    ],
    { description: "Admin-only settings." },
  ),
];
