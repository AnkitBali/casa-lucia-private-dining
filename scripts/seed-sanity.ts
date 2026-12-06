/**
 * Builds scripts/seed.ndjson from lib/content.ts so Sanity starts with the
 * same copy as the site. Import it with:
 *   npm run sanity:seed
 * Photos in public/images are uploaded as Sanity image assets.
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import * as c from "../lib/content";

const root = path.resolve(__dirname, "..");
const asset = (publicPath: string, alt: string) => ({
  _type: "image",
  _sanityAsset: `image@${pathToFileURL(path.join(root, "public", publicPath)).href}`,
  alt,
});
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);

const doc = {
  _id: "privateDiningPage",
  _type: "privateDiningPage",
  meta: { title: c.meta.title, description: c.meta.description },
  hero: {
    eyebrow: c.hero.eyebrow,
    title: c.hero.title,
    titleAccent: c.hero.titleAccent,
    lead: c.hero.lead,
    cta: c.hero.cta,
    secondaryCta: c.hero.secondaryCta,
    image: asset(c.hero.image, c.hero.imageAlt),
    stats: c.hero.stats.map((s) => ({ _key: key(s.label), ...s })),
  },
  intro: c.intro,
  kitchen: {
    image: asset(c.kitchen.image, c.kitchen.imageAlt),
    lines: c.kitchen.lines,
  },
  spaces: c.spaces.map(({ image, imageAlt, ...s }) => ({
    _key: s.id,
    _type: "space",
    ...s,
    image: asset(image, imageAlt),
  })),
  setMenus: c.setMenus.map((m) => ({ _key: key(m.name), ...m })),
  pricing: c.pricing,
  faqs: c.faqs.map((f) => ({ _key: key(f.question), ...f })),
  goodToKnow: c.goodToKnow.map((g) => ({ _key: g.icon, ...g })),
  menusImage: asset(c.photos.menus.src, c.photos.menus.alt),
  enquiryImage: asset(c.photos.enquiry.src, c.photos.enquiry.alt),
};

const out = path.join(__dirname, "seed.ndjson");
writeFileSync(out, JSON.stringify(doc) + "\n");
console.log(`Wrote ${out}`);
