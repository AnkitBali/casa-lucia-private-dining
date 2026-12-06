/**
 * Single source of truth for page copy and business facts.
 * The SEO team can edit this file without touching any component.
 */

export const business = {
  name: "Casa Lucia Ristorante",
  streetAddress: "18 Alfred Lane",
  locality: "Neutral Bay",
  region: "NSW",
  postalCode: "2089",
  country: "AU",
  phoneDisplay: "(02) 5550 1840",
  phoneHref: "+61255501840",
  phoneSchema: "+61 2 5550 1840",
  email: "events@casalucia.example",
  website: "https://casalucia.example",
  cuisine: ["Northern Italian"],
  priceRange: "$$$",
  opened: 2014,
  founder: "Lucia Ferraro",
};

/** Opening hours, used for both the visible list and Restaurant JSON-LD. */
export const hours: {
  days: string[]; // schema.org day names
  label: string;
  slots: { opens: string; closes: string }[];
  display: string;
}[] = [
  {
    days: ["Tuesday", "Wednesday", "Thursday"],
    label: "Tue–Thu",
    slots: [{ opens: "17:30", closes: "22:00" }],
    display: "5:30pm–10pm",
  },
  {
    days: ["Friday", "Saturday"],
    label: "Fri–Sat",
    slots: [
      { opens: "12:00", closes: "15:00" },
      { opens: "17:30", closes: "23:00" },
    ],
    display: "12pm–3pm and 5:30pm–11pm",
  },
  {
    days: ["Sunday"],
    label: "Sun",
    slots: [{ opens: "12:00", closes: "21:00" }],
    display: "12pm–9pm",
  },
];

export const hero = {
  eyebrow: "Private dining · Neutral Bay",
  title: "Private dining in North Sydney,",
  titleAccent: "around one long table.",
  lead: "Handmade pasta, wood-fired mains and a wine cellar all to yourselves. La Cantina seats 24. The Terrazza seats 40. Take the whole restaurant for up to 90.",
  cta: "Enquire about your event",
  secondaryCta: "See the spaces",
  image: "/images/hero-long-table.jpg",
  imageAlt: "A long dining table set with flowers and candles, ready for a private event",
  stats: [
    { value: "24–90", label: "guests seated" },
    { value: "A$85", label: "set menus from, per guest" },
    { value: "1 day", label: "reply from our events team" },
  ],
};

export const intro = {
  kicker: "Since 2014",
  text: "Casa Lucia is chef Lucia Ferraro's Northern Italian kitchen in Neutral Bay. We make the pasta by hand, cook the mains over wood, and pour Italian and NSW wines. For your event, we give you the room and look after the rest.",
};

export const kitchen = {
  image: "/images/kitchen-pasta.jpg",
  imageAlt: "A chef's floured hands lifting fresh ribbons of pasta from a pasta machine",
  lines: ["Pasta, made by hand.", "Mains, cooked over wood.", "Wine, from Italy and NSW."],
};

export type Space = {
  id: "cantina" | "terrazza" | "whole";
  name: string;
  tagline: string;
  seated: number;
  standing: number;
  notes: string;
  description: string;
  image: string;
  imageAlt: string;
};

export const spaces: Space[] = [
  {
    id: "cantina",
    name: "La Cantina",
    tagline: "The wine-cellar room",
    seated: 24,
    standing: 35,
    notes: "Private room, own sound system and screen",
    description:
      "Our wine cellar, closed off just for you. Good for birthdays, board dinners and long lunches. It has its own sound system and a screen for speeches or slideshows.",
    image: "/images/la-cantina.jpg",
    imageAlt: "A long, warmly lit wine cellar lined with bottles",
  },
  {
    id: "terrazza",
    name: "Terrazza",
    tagline: "The covered terrace",
    seated: 40,
    standing: 60,
    notes: "Semi-private, heaters in winter",
    description:
      "Our covered terrace. Semi-private, step-free, and warm in winter thanks to the heaters. A good fit for bigger tables and cocktail-style evenings.",
    image: "/images/terrazza.jpg",
    imageAlt: "Covered terrace with string lights and café tables at dusk",
  },
  {
    id: "whole",
    name: "Whole restaurant",
    tagline: "Exclusive hire",
    seated: 90,
    standing: 120,
    notes: "Exclusive hire, Sundays and Mondays only",
    description:
      "Every room, every table, only your guests. Available on Sundays and Mondays. Ideal for weddings, milestone parties and company events.",
    image: "/images/whole-restaurant.jpg",
    imageAlt: "A long candlelit table set with white flowers and glassware",
  },
];

/** Quick facts shown as icon tiles above the FAQ. Icons: kids | parking | access | cake. */
export const goodToKnow: { icon: "kids" | "parking" | "access" | "cake"; title: string; text: string }[] = [
  { icon: "kids", title: "Kids welcome", text: "Children's menu, A$35." },
  { icon: "parking", title: "Parking nearby", text: "Grosvenor Lane car park, 3 minutes' walk." },
  { icon: "access", title: "Step-free entry", text: "Accessible bathroom. Terrazza is step-free." },
  { icon: "cake", title: "Bring the cake", text: "BYO celebration cake, A$5 per guest." },
];

/** Supporting photos for the menus and enquiry sections. */
export const photos = {
  menus: { src: "/images/pasta-nests.jpg", alt: "Nests of fresh handmade tagliatelle dusted with flour" },
  enquiry: { src: "/images/candlelit-glasses.jpg", alt: "Wine glasses and candlelight on a set dinner table" },
};

export type SetMenu = {
  name: string;
  label: string; // small heading above the name (English gloss of the Italian name)
  price: number; // AUD per guest
  includes: string;
  note?: string;
};

export const setMenus: SetMenu[] = [
  { name: "Pranzo", label: "Lunch", price: 85, includes: "3 courses, shared antipasti" },
  { name: "Classico", label: "Classic", price: 110, includes: "4 courses, shared antipasti" },
  {
    name: "Degustazione",
    label: "Tasting",
    price: 145,
    includes: "6 courses",
    note: "Matched wines option, +A$75 per guest",
  },
];

export const pricing = {
  minSpendWeekend: 2500,
  minSpendOther: 1500,
  depositPercent: 20,
};

export const faqs: { question: string; answer: string }[] = [
  {
    question: "What is the minimum spend for La Cantina?",
    answer:
      "A$2,500 on Friday and Saturday nights, and A$1,500 at other times.",
  },
  {
    question: "How do I confirm a booking?",
    answer:
      "A 20% deposit confirms your booking. Send an enquiry and the events team will take you through the next steps.",
  },
  {
    question: "Can you cater for dietary needs?",
    answer:
      "Yes. Every set menu has vegetarian, vegan and gluten-free versions. Please give us 5 days' notice.",
  },
  {
    question: "Are kids welcome?",
    answer: "Yes, kids are welcome. The children's menu is A$35.",
  },
  {
    question: "Can we bring our own celebration cake?",
    answer: "Yes. Bring your own cake and we charge cakeage of A$5 per guest.",
  },
  {
    question: "Where do guests park?",
    answer:
      "There is paid parking at the Grosvenor Lane car park, a 3-minute walk from the restaurant.",
  },
  {
    question: "Is the venue wheelchair accessible?",
    answer:
      "Entry is step-free and there is an accessible bathroom. The Terrazza is step-free. La Cantina is down 6 steps.",
  },
  {
    question: "How quickly will you reply to my enquiry?",
    answer: "The events team replies within 1 business day.",
  },
];

export const form = {
  heading: "Tell us about your event",
  intro:
    "Share a few details and the events team will reply within 1 business day. No payment is taken at this stage.",
  occasions: [
    "Birthday",
    "Wedding or engagement",
    "Corporate event",
    "Family gathering",
    "Anniversary",
    "Other",
  ],
};

export const meta = {
  path: "/private-dining",
  title: "Private Dining in North Sydney | Casa Lucia, Neutral Bay",
  description:
    "Private dining rooms in North Sydney for 24–90 guests. La Cantina wine cellar, covered Terrazza or the whole restaurant. Set menus from A$85. Enquire online.",
  ogImage: "/images/og.png",
};
