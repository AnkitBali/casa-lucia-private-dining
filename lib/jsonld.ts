import { business, hours } from "./content";
import type { PageContent } from "./getContent";
import { SITE_URL } from "./site";

const pageUrl = `${SITE_URL}/private-dining`;

export const restaurantJsonLd = ({ setMenus }: Pick<PageContent, "setMenus">) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": `${SITE_URL}/#restaurant`,
  name: business.name,
  url: pageUrl,
  telephone: business.phoneSchema,
  email: business.email,
  image: `${SITE_URL}/private-dining/opengraph-image.jpg`,
  servesCuisine: business.cuisine,
  priceRange: business.priceRange,
  foundingDate: String(business.opened),
  founder: { "@type": "Person", name: business.founder },
  address: {
    "@type": "PostalAddress",
    streetAddress: business.streetAddress,
    addressLocality: business.locality,
    addressRegion: business.region,
    postalCode: business.postalCode,
    addressCountry: business.country,
  },
  openingHoursSpecification: hours.flatMap((h) =>
    h.slots.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: s.opens,
      closes: s.closes,
    })),
  ),
  // Set menus are real, priced offers per guest (AUD).
  makesOffer: setMenus.map((m) => ({
    "@type": "Offer",
    name: `${m.name} set menu`,
    description: m.includes + (m.note ? `. ${m.note}` : ""),
    price: m.price,
    priceCurrency: "AUD",
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: m.price,
      priceCurrency: "AUD",
      unitText: "per guest",
    },
  })),
});

export const faqJsonLd = ({ faqs }: Pick<PageContent, "faqs">) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
});

/** Escape "<" so content can never close the script tag. */
export const toJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
