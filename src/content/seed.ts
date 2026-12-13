/**
 * Seed content taken from the approved prototype.
 *
 * Used in two places:
 *  1. `npm run db:seed:generate` turns it into supabase/seed.sql.
 *  2. The site falls back to it when Supabase env vars are not set
 *     (local development before the project is linked).
 *
 * Anything marked PLACEHOLDER, "*" or is_sample must be replaced with the
 * client's real details before launch.
 */
import type {
  Destination,
  Experience,
  Faq,
  GalleryPhoto,
  Homepage,
  SiteContent,
  SiteSettings,
  Testimonial,
  Tour,
} from "@/lib/types";
import { PAGE_DEFAULTS } from "@/lib/pages";
import { DEFAULT_THEME } from "@/lib/theme";

const img = (name: string) => `/media/${name}.jpg`;

export const seedSettings: SiteSettings = {
  business_name: "BooBoo Travels",
  tagline: "Private tours across Sri Lanka from Kandy",
  founded_year: 2023,
  logo_url: "/brand/booboo-badge.png",
  whatsapp: "+94 77 000 0000", // PLACEHOLDER
  phone: "+94 81 000 0000", // PLACEHOLDER
  email: "hello@example.com", // PLACEHOLDER
  address: "Kandy, Sri Lanka",
  facebook_url: "https://www.facebook.com/profile.php?id=61578702236676",
  reply_hours: "Every day, 7 am – 10 pm (GMT+5:30)",
  languages: "English, Sinhala", // confirm with client
  licence_note: "SLTDA National Tourist Guide, licence no. [placeholder]",
  seo_title: "BooBoo Travels | Private Sri Lanka Tours from Kandy",
  seo_description:
    "Private, tailor-made tours of Sri Lanka with a licensed local guide from Kandy. Culture, tea country, wildlife and beaches. Since 2023.",
};

export const seedHomepage: Homepage = {
  hero_eyebrow: "BooBoo Travels · Private tours from Kandy",
  hero_title: "Sri Lanka, privately guided.",
  hero_text:
    "Tailor-made journeys through tea country, ancient cities and wild coastlines, led from first morning to last by one licensed guide who knows the island by heart.",
  hero_cta_label: "Plan my journey",
  hero_image_url: img("haputale-fog"),
  // Sample video made from the prototype photos (CC BY / CC BY-SA, see gallery credits).
  hero_video_url: "/media/hero-sample.mp4",
  hero_caption: "Haputale tea country, 6:40 am · 1,431 m",
  trust_items: [
    { figure: "", label: "Ready-made routes to choose from", auto: "tour_count" },
    { figure: "Since 2023", label: "Private tours from Kandy" },
    { figure: "4.9 / 5*", label: "Average from 380 guest reviews" },
    { figure: "1 guide", label: "Private vehicle, never a group" },
  ],
  guide_heading: "Ayubowan. I'm Kasun, and I'll be with you the whole way.", // guide name PLACEHOLDER
  guide_text:
    "I grew up in Kandy, between the temple drums and the tea hills. I've guided travellers to the places I love most, from the 1,202 steps of Sigiriya to quiet village kitchens where lunch is cooked over a wood fire.\n\nYou won't be handed between drivers and agents. I plan your route, drive you myself and introduce you to the people behind the island's stories.",
  guide_image_url: null,
  guide_name: "Kasun", // PLACEHOLDER
  reasons: [
    { title: "One guide, start to finish", text: "The person who plans your route is the person who meets you at the airport and drives every mile." },
    { title: "Designed around your pace", text: "Early starts or long breakfasts. Every itinerary is drafted for you, then refined together." },
    { title: "Stays chosen in person", text: "Tea-estate bungalows, fort villas and safari camps we have visited and trust." },
    { title: "Clear, all-in pricing", text: "Vehicle, fuel, guide fees and entrance tickets itemised before you commit." },
  ],
  sections: [
    { key: "trust", visible: true },
    { key: "guide", visible: true },
    { key: "tours", visible: true },
    { key: "destinations", visible: true },
    { key: "reasons", visible: true },
    { key: "experiences", visible: true },
    { key: "testimonials", visible: true },
    { key: "gallery", visible: true },
    { key: "faq", visible: true },
    { key: "inquiry", visible: true },
  ],
};

const commonIncluded = [
  "Private air-conditioned vehicle with your guide as driver",
  "Airport pickup and drop-off",
  "Fuel, tolls, parking and guide accommodation",
];
const commonExcluded = ["International flights and Sri Lanka ETA (visa)", "Site entrance tickets", "Tips and personal expenses"];

function tour(t: Partial<Tour> & Pick<Tour, "slug" | "title" | "category" | "days" | "route" | "summary">): Tour {
  return {
    best_months: "December – April",
    overview: t.summary,
    highlights: [],
    itinerary: [],
    included: commonIncluded,
    excluded: commonExcluded,
    good_to_know: [],
    price_from_usd: null,
    price_note: "Per person, 2 travellers sharing · sample price",
    cover_image_url: null,
    cover_video_url: null,
    gallery: [],
    seo_title: `${t.title} | BooBoo Travels`,
    seo_description: t.summary,
    is_published: true,
    show_on_home: false,
    is_featured: false,
    sort_order: 0,
    ...t,
  };
}

export const seedTours: Tour[] = [
  tour({
    slug: "classic-island-circle",
    title: "The Classic Island Circle",
    category: "culture",
    days: 10,
    route: "Sigiriya · Kandy · Ella · Yala · Galle",
    summary: "The essential Sri Lanka in one unhurried loop, with two nights in tea country.",
    overview:
      "Ten days, one guide and one vehicle. You start in the Cultural Triangle, climb into the tea hills, ride the blue train to Ella, look for leopards in Yala and finish on the south coast. Driving days are kept to three or four hours, with stops whenever something is worth seeing.",
    highlights: [
      "Sunrise climb of Sigiriya, the Lion Rock",
      "Evening puja at the Temple of the Tooth",
      "Reserved seats on the Kandy–Ella hill train",
      "Two jeep safaris in Yala National Park",
      "Tea-factory tour and tasting in the hills",
      "Sunset on the ramparts of Galle Fort",
    ],
    itinerary: [
      { title: "Arrive and drive to Sigiriya", overnight: "Sigiriya", meta: "Drive ~4 h · Dinner", description: "We meet you at Bandaranaike International Airport and drive north through coconut country to Sigiriya (about 4 hours). Evening village walk and dinner at your lodge." },
      { title: "Sigiriya rock and Polonnaruwa", overnight: "Sigiriya", meta: "Climb ~1,200 steps · Breakfast", description: "Climb the Lion Rock at opening time to beat the heat, then cycle the 12th-century ruins of Polonnaruwa in the afternoon." },
      { title: "Dambulla caves to Kandy", overnight: "Kandy", meta: "Drive ~3 h · Breakfast", description: "The painted cave temples of Dambulla, a spice-garden lunch stop, then on to Kandy for the evening offering at the Temple of the Tooth." },
      { title: "A day in Kandy", overnight: "Kandy", meta: "Easy day · Breakfast", description: "Our home town. The Royal Botanical Gardens at Peradeniya, the central market, a lakeside walk and a Kandyan dance performance." },
      { title: "Into tea country", overnight: "Nuwara Eliya", meta: "Drive ~3 h · Breakfast", description: "Wind up into the hills past Ramboda Falls, with a tea-factory tour and tasting before settling into a colonial-era bungalow." },
      { title: "The blue train to Ella", overnight: "Ella", meta: "Train ~3 h · Breakfast", description: "Reserved seats on the hill-country line from Nanu Oya to Ella, among the most scenic train rides anywhere. We meet you at the station." },
      { title: "Little Adam's Peak, then south", overnight: "Tissamaharama", meta: "Drive ~3 h · Safari", description: "Sunrise walk up Little Adam's Peak and a stop at the Nine Arch Bridge, then down to the dry zone for an afternoon jeep safari." },
      { title: "Yala at dawn", overnight: "Galle", meta: "Safari + drive ~3 h · Breakfast", description: "A second safari at first light, the best time for leopards, then along the coast road to Galle." },
      { title: "Galle Fort and Koggala", overnight: "Galle", meta: "Easy day · Breakfast", description: "Walk the ramparts and lanes of the fort, meet the stilt fishermen at Koggala and end with sunset on the walls. Whale watching from Mirissa is an option from November to April." },
      { title: "Departure", overnight: "", meta: "Drive ~2 h · Breakfast", description: "Drive to the airport on the Southern Expressway (about 2 hours), with time for a last beach breakfast." },
    ],
    included: [
      ...commonIncluded,
      "9 nights in boutique hotels, breakfast daily",
      "Reserved train seats, Nanu Oya to Ella",
      "Two Yala jeep safaris with park fees",
    ],
    excluded: ["International flights and Sri Lanka ETA (visa)", "Site entrance tickets (Sigiriya, Temple of the Tooth and others)", "Lunches and most dinners", "Whale watching (optional, Nov–Apr)", "Tips and personal expenses"],
    good_to_know: [
      { label: "Starts and ends", text: "Bandaranaike International Airport (CMB), Colombo" },
      { label: "Pace", text: "Moderate. Most driving days are 3–4 hours with stops." },
      { label: "Fitness", text: "Sigiriya has about 1,200 steps; everything else is easy walking." },
      { label: "Changes", text: "Add beach days, swap Yala for Udawalawe, or shorten to 7 days." },
    ],
    price_from_usd: 1450,
    price_note: "Per person, 2 travellers, boutique stays · sample price",
    cover_image_url: img("sigiriya"),
    gallery: [
      { url: img("kandy-temple"), alt: "Temple of the Tooth, Kandy" },
      { url: img("tea-nuwara-eliya"), alt: "Tea estates near Nuwara Eliya" },
      { url: img("yala-leopard"), alt: "Leopard in Yala" },
      { url: img("galle-fort"), alt: "Galle Fort lighthouse" },
    ],
    seo_title: "Classic Sri Lanka Tour, 10 Days Private | BooBoo Travels",
    seo_description:
      "A private 10-day loop of Sri Lanka from Kandy: Sigiriya, the Temple of the Tooth, the Ella train, Yala safaris and Galle Fort. Tailor-made by a licensed local guide.",
    show_on_home: true,
    is_featured: true,
    sort_order: 1,
  }),
  tour({ slug: "hill-country-by-rail", title: "Hill Country by Rail", category: "hills", days: 4, route: "Kandy · Nanu Oya · Ella", summary: "Reserved seats on the Kandy to Ella line, then a night in an estate bungalow.", price_from_usd: 520, cover_image_url: img("nine-arch-bridge"), show_on_home: true, sort_order: 2 }),
  tour({ slug: "kandy-day-with-a-local", title: "Kandy Day with a Local", category: "culture", days: 1, route: "Temple of the Tooth · Peradeniya · market", summary: "Our home town in a day: morning puja, the botanical gardens and a market lunch.", best_months: "Year-round", price_from_usd: 85, cover_image_url: img("kandy-temple"), sort_order: 3 }),
  tour({ slug: "southern-shores-and-whales", title: "Southern Shores & Whales", category: "coast", days: 6, route: "Galle · Mirissa · Tangalle", summary: "Ramparts at sunset, blue whales at dawn (Nov–Apr) and quiet beach villas.", best_months: "November – April", price_from_usd: 890, cover_image_url: img("mirissa"), show_on_home: true, sort_order: 4 }),
  tour({ slug: "leopards-and-elephants", title: "Leopards & Elephants", category: "wildlife", days: 5, route: "Minneriya · Udawalawe · Yala", summary: "Private jeeps at first light in the parks with the best wildlife sightings.", best_months: "February – September", price_from_usd: 980, cover_image_url: img("yala-leopard"), show_on_home: true, sort_order: 5 }),
  tour({ slug: "ancient-kingdoms", title: "Ancient Kingdoms", category: "culture", days: 5, route: "Anuradhapura · Polonnaruwa · Dambulla", summary: "Two thousand years of royal capitals, temples and cave paintings.", best_months: "January – September", price_from_usd: 690, cover_image_url: img("cultural-triangle"), show_on_home: true, sort_order: 6 }),
  tour({ slug: "tea-country-escape", title: "Tea Country Escape", category: "hills", days: 3, route: "Nuwara Eliya · Haputale", summary: "Estate walks, a factory tasting and breakfast at Lipton's Seat.", best_months: "January – April", price_from_usd: 380, cover_image_url: img("tea-nuwara-eliya"), sort_order: 7 }),
  tour({ slug: "galle-fort-slow-stay", title: "Galle Fort Slow Stay", category: "coast", days: 3, route: "Galle · Koggala · Unawatuna", summary: "Colonial lanes, stilt fishermen at Koggala and a cooking class by the lagoon.", price_from_usd: 410, cover_image_url: img("galle-fort"), show_on_home: true, sort_order: 8 }),
  tour({ slug: "adams-peak-sunrise", title: "Adam's Peak Sunrise", category: "hills", days: 2, route: "Kandy · Dalhousie · Sri Pada", summary: "A night climb with pilgrims to watch the summit's shadow at dawn (Dec–May).", best_months: "December – May", price_from_usd: 210, cover_image_url: img("adams-peak"), sort_order: 9 }),
];

function dest(d: Partial<Destination> & Pick<Destination, "slug" | "name" | "region" | "summary" | "best_months" | "best_month_numbers" | "hero_image_url">): Destination {
  return {
    intro: d.summary,
    hero_video_url: null,
    facts: [],
    things_to_do: [],
    eat: [],
    stay: [],
    local_tip: "",
    travel_times: [],
    seo_title: `${d.name}, Sri Lanka | BooBoo Travels`,
    seo_description: d.summary,
    is_published: true,
    show_on_home: false,
    sort_order: 0,
    ...d,
  };
}

export const seedDestinations: Destination[] = [
  dest({ slug: "sigiriya", name: "Sigiriya", region: "cultural-triangle", summary: "A 5th-century palace on a 180 m granite rock.", best_months: "Jan – Sep", best_month_numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9], hero_image_url: img("sigiriya"), show_on_home: true, sort_order: 1 }),
  dest({ slug: "dambulla-and-polonnaruwa", name: "Dambulla & Polonnaruwa", region: "cultural-triangle", summary: "Painted cave temples and a medieval royal capital.", best_months: "Jan – Sep", best_month_numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9], hero_image_url: img("cultural-triangle"), sort_order: 2 }),
  dest({
    slug: "kandy",
    name: "Kandy",
    region: "kandy-centre",
    summary: "Our home: the last royal capital and the Temple of the Tooth.",
    intro:
      "Kandy held out as the capital of the last Sinhalese kingdom until 1815. Today it is a UNESCO World Heritage city whose heart is the Temple of the Sacred Tooth Relic, where drums and offerings mark the day three times.\n\nIt is also the natural crossroads of the island: two to three hours from Sigiriya, the tea country and the airport. That's why every BooBoo Travels trip passes through.",
    best_months: "Jan – Apr",
    best_month_numbers: [1, 2, 3, 4, 7, 8],
    hero_image_url: img("kandy-temple"),
    facts: [
      { label: "Elevation", value: "About 500 m" },
      { label: "From the airport", value: "About 3 hours" },
      { label: "Best time", value: "January – April" },
      { label: "Ideal stay", value: "2 nights" },
    ],
    things_to_do: [
      { title: "Temple of the Sacred Tooth Relic", tag: "2 hrs", text: "Sri Lanka's most revered Buddhist shrine. Dress in white or light colours with shoulders and knees covered." },
      { title: "Royal Botanical Gardens, Peradeniya", tag: "Half day", text: "Avenues of royal palms, a giant Javan fig and a whole house of orchids, 15 minutes from town." },
      { title: "Kandy Lake at golden hour", tag: "1 hr", text: "An easy loop on the lakeside path as the temple lights come on." },
      { title: "Kandyan dance performance", tag: "Evening", text: "Drummers, fire-walkers and dancers in the costumes of the old royal court." },
      { title: "Udawatta Kele forest", tag: "2 hrs", text: "The old royal forest behind the temple: monkeys, birdlife and quiet trails." },
      { title: "Bahirawakanda viewpoint", tag: "1 hr", text: "A hilltop Buddha statue with the best panorama over the whole city." },
    ],
    eat: [
      { title: "Rice and curry, home style", tag: "Lunch", text: "Lunch with a local family: a dozen small curries, sambols and papadum." },
      { title: "Central market snacks", tag: "Morning", text: "Wade, hoppers and king coconut among the spice and fruit stalls." },
      { title: "Lakeside high tea", tag: "Afternoon", text: "Ceylon tea and short eats in one of the old colonial hotels." },
    ],
    stay: [
      { title: "Lake-view boutique hotels", tag: "Boutique", text: "Small hotels in the hills above the lake, a few minutes' drive from the temple." },
      { title: "Tea-estate bungalows", tag: "Luxury", text: "Restored planters' bungalows within an hour of town, with full board." },
      { title: "Family guesthouses", tag: "Comfort", text: "Simple, spotless rooms with home cooking and a warm welcome." },
    ],
    local_tip: "Go to the Temple of the Tooth for the 5:30 am offering. The drums start in the dark, the crowds haven't arrived, and the lake is still.",
    travel_times: [
      { from: "Colombo airport (CMB)", time: "~3 h" },
      { from: "Sigiriya", time: "~2.5 h" },
      { from: "Nuwara Eliya", time: "~3 h" },
      { from: "Ella", time: "~5 h by road, ~7 h by train" },
      { from: "Galle", time: "~4.5 h" },
    ],
    show_on_home: true,
    sort_order: 3,
  }),
  dest({ slug: "adams-peak", name: "Adam's Peak", region: "kandy-centre", summary: "A night pilgrimage to a 2,243 m summit for sunrise.", best_months: "Dec – May", best_month_numbers: [12, 1, 2, 3, 4, 5], hero_image_url: img("adams-peak"), sort_order: 4 }),
  dest({ slug: "nuwara-eliya", name: "Nuwara Eliya", region: "hills", summary: "Cool air, colonial bungalows and high-grown tea.", best_months: "Feb – Apr", best_month_numbers: [2, 3, 4], hero_image_url: img("tea-nuwara-eliya"), sort_order: 5 }),
  dest({ slug: "haputale", name: "Haputale", region: "hills", summary: "Misty ridges and breakfast at Lipton's Seat.", best_months: "Jan – Mar", best_month_numbers: [1, 2, 3], hero_image_url: img("haputale-fog"), sort_order: 6 }),
  dest({ slug: "ella", name: "Ella", region: "hills", summary: "The Nine Arch Bridge, Ella Rock and Little Adam's Peak.", best_months: "Jan – Apr", best_month_numbers: [1, 2, 3, 4, 7, 8], hero_image_url: img("nine-arch-bridge"), show_on_home: true, sort_order: 7 }),
  dest({ slug: "yala", name: "Yala", region: "wildlife", summary: "Leopards, sloth bears and lagoons full of birds.", best_months: "Feb – Jul", best_month_numbers: [2, 3, 4, 5, 6, 7], hero_image_url: img("yala-leopard"), show_on_home: true, sort_order: 8 }),
  dest({ slug: "minneriya", name: "Minneriya", region: "wildlife", summary: "The Gathering: hundreds of elephants at the tank.", best_months: "Jul – Oct", best_month_numbers: [7, 8, 9, 10], hero_image_url: img("minneriya-elephants"), sort_order: 9 }),
  dest({ slug: "galle-fort", name: "Galle Fort", region: "south-coast", summary: "A walled UNESCO fort town on the Indian Ocean.", best_months: "Dec – Apr", best_month_numbers: [12, 1, 2, 3, 4], hero_image_url: img("galle-fort"), show_on_home: true, sort_order: 10 }),
  dest({ slug: "mirissa", name: "Mirissa", region: "south-coast", summary: "A crescent beach and the best blue-whale trips.", best_months: "Nov – Apr", best_month_numbers: [11, 12, 1, 2, 3, 4], hero_image_url: img("mirissa"), sort_order: 11 }),
  dest({ slug: "koggala", name: "Koggala", region: "south-coast", summary: "Stilt fishermen, a quiet lagoon and turtle beaches.", best_months: "Dec – Apr", best_month_numbers: [12, 1, 2, 3, 4], hero_image_url: img("stilt-fishermen"), sort_order: 12 }),
];

export const seedExperiences: Experience[] = [
  { title: "Tea at first light", description: "Walk the estate rows with pluckers in Haputale, then cup the morning flush in a 1920s factory.", season_label: "Year-round", image_url: img("tea-nuwara-eliya"), is_published: true, sort_order: 1 },
  { title: "Stilt fishermen at Koggala", description: "Meet the families who still fish from poles in the surf, and learn why the tradition began.", season_label: "Dec – Apr", image_url: img("stilt-fishermen"), is_published: true, sort_order: 2 },
  { title: "The Gathering", description: "Hundreds of wild elephants converge on Minneriya tank as the dry season peaks.", season_label: "Jul – Oct", image_url: img("minneriya-elephants"), is_published: true, sort_order: 3 },
  { title: "Sunrise on Adam's Peak", description: "A night climb with pilgrims to watch the peak cast its triangular shadow at dawn.", season_label: "Dec – May", image_url: img("adams-peak"), is_published: true, sort_order: 4 },
];

// SAMPLE reviews for the prototype. Replace with real reviews (with permission) before launch.
// Sample reviews have no guest photo on purpose (initials are shown): a stranger's face
// next to an invented review would look real. Real reviews get the guest's own photo.
export const seedTestimonials: Testimonial[] = [
  { quote: "Kasun made the island feel like it had been arranged just for us. Every evening he asked what we had loved, and the next day quietly reflected it.", guest_name: "Emma & James H.", guest_detail: "United Kingdom · Classic Island Circle", guest_photo_url: null, source: "facebook", is_sample: true, is_published: true, show_on_home: true, sort_order: 1 },
  { quote: "We travelled with two children and a grandmother. The pacing, the rest stops, the hotel choices: nothing was left to chance.", guest_name: "The Fischer family", guest_detail: "Germany · Hill Country by Rail", guest_photo_url: null, source: "google", is_sample: true, is_published: true, show_on_home: true, sort_order: 2 },
  { quote: "Our leopard sighting in Yala was extraordinary, but it is the village lunch in Dambulla we talk about most.", guest_name: "Priya N.", guest_detail: "Australia · Leopards & Elephants", guest_photo_url: null, source: "email", is_sample: true, is_published: true, show_on_home: true, sort_order: 3 },
];

export const seedFaqs: Faq[] = [
  { question: "When is the best time to visit Sri Lanka?", answer: "Sri Lanka has two monsoons, so somewhere is always in season. The west and south coasts and hill country are best from December to April; the east coast from May to September. We will route your trip around the weather.", show_on_home: true, show_on_contact: false, is_published: true, sort_order: 1 },
  { question: "Do I need a visa?", answer: "Most nationalities need an Electronic Travel Authorisation (ETA) before arrival. Apply through the official Sri Lanka ETA website and check the current rules for your passport.", show_on_home: true, show_on_contact: false, is_published: true, sort_order: 2 },
  { question: "What is included in a private tour?", answer: "A private air-conditioned vehicle, your guide as driver, fuel, parking, highway tolls and guide accommodation. Hotels, entrance tickets and meals can be included or left to you. Exact inclusions are listed in each quote.", show_on_home: true, show_on_contact: false, is_published: true, sort_order: 3 },
  { question: "Can you change an itinerary or build one from scratch?", answer: "Yes. Every listed tour is a starting point. Most guests ask for a custom route after a short call about pace, interests and budget.", show_on_home: true, show_on_contact: false, is_published: true, sort_order: 4 },
  { question: "How do I book and pay?", answer: "Send an inquiry, agree the itinerary, then confirm with a deposit by bank transfer. The balance is paid on arrival.", show_on_home: true, show_on_contact: true, is_published: true, sort_order: 5 },
  { question: "Is it suitable for children or older travellers?", answer: "Yes. We plan shorter drive days, child seats on request and hotels with lifts or ground-floor rooms where needed.", show_on_home: true, show_on_contact: false, is_published: true, sort_order: 6 },
  { question: "How quickly will you reply?", answer: "Usually within an hour between 7 am and 10 pm Sri Lanka time (GMT+5:30), and always within a day.", show_on_home: false, show_on_contact: true, is_published: true, sort_order: 7 },
  { question: "Can you pick us up from the airport?", answer: "Yes. Every tour includes pickup at Bandaranaike International Airport (CMB). Airport transfers can also be booked on their own.", show_on_home: false, show_on_contact: true, is_published: true, sort_order: 8 },
];

// Prototype photos from Wikimedia Commons. Replace with BooBoo Travels' own photography.
export const seedGallery: GalleryPhoto[] = [
  { image_url: img("sigiriya"), caption: "Sigiriya from the air", place: "Cultural Triangle", category: "heritage", credit: "dronepicr, CC BY 2.0", is_published: true, show_on_home: true, sort_order: 1 },
  { image_url: img("secret-beach"), caption: "Secret Beach", place: "Mirissa", category: "coast", credit: "Praveenshashika, CC BY-SA 4.0", is_published: true, show_on_home: true, sort_order: 2 },
  { image_url: img("haputale-fog"), caption: "Morning fog on the estate", place: "Haputale", category: "hills", credit: "Vyacheslav Argenberg, CC BY 4.0", is_published: true, show_on_home: false, sort_order: 3 },
  { image_url: img("yala-leopard"), caption: "Leopard at rest", place: "Yala National Park", category: "wildlife", credit: "Eli Solidum, CC BY-SA 4.0", is_published: true, show_on_home: false, sort_order: 4 },
  { image_url: img("kandy-temple"), caption: "Temple of the Sacred Tooth Relic", place: "Kandy", category: "heritage", credit: "Vyacheslav Argenberg, CC BY 4.0", is_published: true, show_on_home: true, sort_order: 5 },
  { image_url: img("nine-arch-bridge"), caption: "Nine Arch Bridge", place: "Ella", category: "hills", credit: "Dr.S.Rajivraja, CC BY-SA 4.0", is_published: true, show_on_home: true, sort_order: 6 },
  { image_url: img("stilt-fishermen"), caption: "Stilt fishermen", place: "Near Galle", category: "coast", credit: "Jakub Hałun, CC BY 4.0", is_published: true, show_on_home: true, sort_order: 7 },
  { image_url: img("minneriya-elephants"), caption: "The Gathering", place: "Minneriya", category: "wildlife", credit: "Eli Solidum, CC BY-SA 4.0", is_published: true, show_on_home: true, sort_order: 8 },
  { image_url: img("galle-fort"), caption: "Lighthouse on the ramparts", place: "Galle Fort", category: "heritage", credit: "calflier001, CC BY-SA 2.0", is_published: true, show_on_home: false, sort_order: 9 },
  { image_url: img("tea-nuwara-eliya"), caption: "High-grown tea", place: "Nuwara Eliya", category: "hills", credit: "Vyacheslav Argenberg, CC BY 4.0", is_published: true, show_on_home: true, sort_order: 10 },
  { image_url: img("mirissa"), caption: "Clear water, early morning", place: "Mirissa", category: "coast", credit: "Thedani Karasnagoda, CC BY-SA 4.0", is_published: true, show_on_home: false, sort_order: 11 },
  { image_url: img("adams-peak"), caption: "Dawn from the summit", place: "Adam's Peak", category: "hills", credit: "Dhanushka Meegaswatte, CC BY-SA 4.0", is_published: true, show_on_home: false, sort_order: 12 },
  { image_url: img("cultural-triangle"), caption: "Forest plains", place: "Cultural Triangle", category: "heritage", credit: "dronepicr, CC BY 2.0", is_published: true, show_on_home: false, sort_order: 13 },
];

export const seedContent: SiteContent = {
  // Theme colours/fonts and page copy start from the code defaults
  // (src/lib/theme.ts, src/lib/pages.ts); the admin stores only what it changes.
  theme: DEFAULT_THEME,
  pages: PAGE_DEFAULTS,
  settings: seedSettings,
  homepage: seedHomepage,
  tours: seedTours,
  destinations: seedDestinations,
  experiences: seedExperiences,
  testimonials: seedTestimonials,
  faqs: seedFaqs,
  gallery: seedGallery,
};
