/**
 * What the dashboard can edit, section by section. The editor UI is drawn from
 * these definitions, and the save action only accepts fields listed here.
 * Top-level field names are keys of the Sanity "privateDiningPage" document.
 */

export type Field =
  | { kind: "text"; name: string; label: string; hint?: string; max?: number; multiline?: boolean; optional?: boolean }
  | { kind: "number"; name: string; label: string; hint?: string; prefix?: string; suffix?: string }
  | { kind: "select"; name: string; label: string; options: { value: string; label: string }[] }
  | { kind: "image"; name: string; label: string; hint?: string }
  | { kind: "lines"; name: string; label: string; hint?: string }
  | { kind: "group"; name: string; label?: string; fields: Field[] }
  | {
      kind: "list";
      name: string;
      label: string;
      itemLabel: string;
      /** Field shown as each card's heading. */
      itemTitle?: string;
      fields: Field[];
      /** Fixed items (e.g. the three rooms): no add, remove or reorder. */
      fixed?: boolean;
      max?: number;
    };

export type Section = { slug: string; title: string; summary: string; fields: Field[] };

const imageHint = "JPG or PNG, landscape, under 4 MB.";

export const sections: Section[] = [
  {
    slug: "hero",
    title: "Top of page",
    summary: "Headline, intro line, buttons, the big photo and the three quick stats.",
    fields: [
      {
        kind: "group",
        name: "hero",
        fields: [
          { kind: "text", name: "eyebrow", label: "Small line above the headline", max: 40 },
          { kind: "text", name: "title", label: "Headline", max: 60 },
          { kind: "text", name: "titleAccent", label: "Headline, italic ending", max: 40 },
          { kind: "text", name: "lead", label: "Intro paragraph", multiline: true, max: 220 },
          { kind: "text", name: "cta", label: "Main button", max: 30 },
          { kind: "text", name: "secondaryCta", label: "Second button", max: 30 },
          { kind: "image", name: "image", label: "Hero photo", hint: imageHint },
          {
            kind: "list",
            name: "stats",
            label: "Quick stats",
            itemLabel: "Stat",
            itemTitle: "value",
            fixed: true,
            fields: [
              { kind: "text", name: "value", label: "Number", max: 10 },
              { kind: "text", name: "label", label: "Label", max: 40 },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "story",
    title: "Story & kitchen",
    summary: "The short welcome under the hero, and the kitchen photo band.",
    fields: [
      {
        kind: "group",
        name: "intro",
        label: "Welcome",
        fields: [
          { kind: "text", name: "kicker", label: "Small label", max: 30 },
          { kind: "text", name: "text", label: "Welcome text", multiline: true, max: 400 },
        ],
      },
      {
        kind: "group",
        name: "kitchen",
        label: "Kitchen band",
        fields: [
          { kind: "image", name: "image", label: "Kitchen photo", hint: imageHint },
          { kind: "lines", name: "lines", label: "Lines over the photo", hint: "One per line. Each splits at the comma: the part after it is shown in italics." },
        ],
      },
    ],
  },
  {
    slug: "spaces",
    title: "Spaces",
    summary: "La Cantina, the Terrazza and the whole restaurant: words, capacities and photos.",
    fields: [
      {
        kind: "list",
        name: "spaces",
        label: "Rooms",
        itemLabel: "Room",
        itemTitle: "name",
        fixed: true,
        fields: [
          { kind: "text", name: "name", label: "Name", max: 30 },
          { kind: "text", name: "tagline", label: "Tagline", max: 40 },
          { kind: "number", name: "seated", label: "Guests seated", hint: "Also used to check enquiry guest numbers." },
          { kind: "number", name: "standing", label: "Guests standing" },
          { kind: "text", name: "notes", label: "Short note", max: 60 },
          { kind: "text", name: "description", label: "Description", multiline: true, max: 300 },
          { kind: "image", name: "image", label: "Photo", hint: imageHint },
        ],
      },
    ],
  },
  {
    slug: "menus",
    title: "Set menus",
    summary: "Menu names, prices per guest and what each includes.",
    fields: [
      {
        kind: "list",
        name: "setMenus",
        label: "Menus",
        itemLabel: "Menu",
        itemTitle: "name",
        max: 5,
        fields: [
          { kind: "text", name: "name", label: "Name", max: 24 },
          { kind: "text", name: "label", label: "Small label above the name", max: 20 },
          { kind: "number", name: "price", label: "Price per guest", prefix: "A$" },
          { kind: "text", name: "includes", label: "What's included", max: 60 },
          { kind: "text", name: "note", label: "Extra note", max: 60, optional: true },
        ],
      },
      { kind: "image", name: "menusImage", label: "Photo beside the menu", hint: imageHint },
    ],
  },
  {
    slug: "booking",
    title: "Pricing & booking",
    summary: "Minimum spends, deposit and the photo beside the enquiry form.",
    fields: [
      {
        kind: "group",
        name: "pricing",
        fields: [
          { kind: "number", name: "minSpendWeekend", label: "La Cantina minimum spend, Fri & Sat nights", prefix: "A$" },
          { kind: "number", name: "minSpendOther", label: "La Cantina minimum spend, other times", prefix: "A$" },
          { kind: "number", name: "depositPercent", label: "Deposit to confirm", suffix: "%", hint: "If you change these, update the FAQ answers that mention them too." },
        ],
      },
      { kind: "image", name: "enquiryImage", label: "Photo beside the enquiry form", hint: imageHint },
    ],
  },
  {
    slug: "faqs",
    title: "FAQs",
    summary: "Questions and answers. These also appear in Google's FAQ results.",
    fields: [
      {
        kind: "list",
        name: "faqs",
        label: "Questions",
        itemLabel: "Question",
        itemTitle: "question",
        max: 15,
        fields: [
          { kind: "text", name: "question", label: "Question", max: 100 },
          { kind: "text", name: "answer", label: "Answer", multiline: true, max: 400 },
        ],
      },
    ],
  },
  {
    slug: "good-to-know",
    title: "Good to know",
    summary: "The four quick-fact tiles above the FAQs.",
    fields: [
      {
        kind: "list",
        name: "goodToKnow",
        label: "Tiles",
        itemLabel: "Tile",
        itemTitle: "title",
        max: 4,
        fields: [
          {
            kind: "select",
            name: "icon",
            label: "Icon",
            options: [
              { value: "kids", label: "Kids" },
              { value: "parking", label: "Parking" },
              { value: "access", label: "Accessibility" },
              { value: "cake", label: "Cake" },
            ],
          },
          { kind: "text", name: "title", label: "Title", max: 30 },
          { kind: "text", name: "text", label: "Text", max: 80 },
        ],
      },
    ],
  },
  {
    slug: "seo",
    title: "Google & sharing",
    summary: "The title and description shown in Google results and link previews.",
    fields: [
      {
        kind: "group",
        name: "meta",
        fields: [
          { kind: "text", name: "title", label: "Page title", max: 60, hint: "Shown as the blue link in Google. Keep it under 60 characters." },
          { kind: "text", name: "description", label: "Description", multiline: true, max: 160, hint: "Shown under the link in Google. Keep it under 160 characters." },
        ],
      },
    ],
  },
];

export const findSection = (slug: string) => sections.find((s) => s.slug === slug);

/** Sanity image reference ("image-<id>-<w>x<h>-<ext>") → CDN URL, resized for previews. */
export function imageUrl(ref: string | undefined, width = 640) {
  const m = ref?.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/);
  if (!m) return undefined;
  const project = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
  return `https://cdn.sanity.io/images/${project}/${dataset}/${m[1]}-${m[2]}.${m[3]}?w=${width}&auto=format`;
}
