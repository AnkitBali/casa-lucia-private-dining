import "server-only";
import { createClient, defineQuery } from "next-sanity";
import * as defaults from "./content";
import { apiVersion, dataset, projectId, sanityEnabled } from "@/sanity/env";

export type PageContent = {
  meta: typeof defaults.meta;
  hero: typeof defaults.hero;
  intro: typeof defaults.intro;
  kitchen: typeof defaults.kitchen;
  spaces: defaults.Space[];
  setMenus: defaults.SetMenu[];
  pricing: typeof defaults.pricing;
  faqs: typeof defaults.faqs;
  goodToKnow: typeof defaults.goodToKnow;
  photos: typeof defaults.photos;
};

const fallback: PageContent = {
  meta: defaults.meta,
  hero: defaults.hero,
  intro: defaults.intro,
  kitchen: defaults.kitchen,
  spaces: defaults.spaces,
  setMenus: defaults.setMenus,
  pricing: defaults.pricing,
  faqs: defaults.faqs,
  goodToKnow: defaults.goodToKnow,
  photos: defaults.photos,
};

/** Cache tag the Sanity webhook revalidates (see app/api/revalidate). */
export const CONTENT_TAG = "private-dining";

// Images come back as CDN URL strings, so the page keeps using next/image as before.
const PAGE_QUERY = defineQuery(`*[_type == "privateDiningPage" && _id == "privateDiningPage"][0]{
  meta,
  hero{ ..., "image": image.asset->url, "imageAlt": image.alt },
  intro,
  kitchen{ ..., "image": image.asset->url, "imageAlt": image.alt },
  spaces[]{ ..., "image": image.asset->url, "imageAlt": image.alt },
  setMenus,
  pricing,
  faqs,
  goodToKnow,
  "photos": {
    "menus": { "src": menusImage.asset->url, "alt": menusImage.alt },
    "enquiry": { "src": enquiryImage.asset->url, "alt": enquiryImage.alt }
  }
}`);

const client = sanityEnabled
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;

type Doc = { [K in keyof PageContent]?: Partial<PageContent[K]> | null };

/** Keep the default for any field the editor left empty. */
function mergeObject<T extends object>(base: T, override: Partial<T> | null | undefined): T {
  if (!override) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v !== null && v !== undefined && v !== "" && k in base) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

const nonEmpty = <T,>(arr: T[] | null | undefined, base: T[]) => (arr && arr.length > 0 ? arr : base);

/**
 * Content for /private-dining. Runs at build time (the page is static) and
 * again only when the webhook revalidates CONTENT_TAG, so visitors never wait on Sanity.
 */
export async function getPageContent(): Promise<PageContent> {
  if (!client) return fallback;
  try {
    const doc = await client.fetch<Doc | null>(PAGE_QUERY, {}, { next: { tags: [CONTENT_TAG] } });
    if (!doc) return fallback;
    return {
      meta: mergeObject(fallback.meta, doc.meta),
      hero: mergeObject(fallback.hero, doc.hero),
      intro: mergeObject(fallback.intro, doc.intro),
      kitchen: mergeObject(fallback.kitchen, doc.kitchen),
      // Rooms: merge each by id so a missing photo or field falls back to the file.
      spaces: fallback.spaces.map((base) =>
        mergeObject(base, (doc.spaces as Partial<defaults.Space>[] | undefined)?.find((s) => s.id === base.id)),
      ),
      setMenus: nonEmpty(doc.setMenus as defaults.SetMenu[] | undefined, fallback.setMenus),
      pricing: mergeObject(fallback.pricing, doc.pricing),
      faqs: nonEmpty(doc.faqs as PageContent["faqs"] | undefined, fallback.faqs),
      goodToKnow: nonEmpty(doc.goodToKnow as PageContent["goodToKnow"] | undefined, fallback.goodToKnow),
      photos: {
        menus: mergeObject(fallback.photos.menus, doc.photos?.menus),
        enquiry: mergeObject(fallback.photos.enquiry, doc.photos?.enquiry),
      },
    };
  } catch (err) {
    // Never fail a build or a page because the CMS is unreachable.
    console.error("[sanity] fetch failed, using lib/content.ts", err);
    return fallback;
  }
}
