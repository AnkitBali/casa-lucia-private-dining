import type { Metadata } from "next";
import Image from "next/image";
import EnquiryForm from "@/components/EnquiryForm";
import { business, faqs, hero, hours, meta, pricing, setMenus, spaces } from "@/lib/content";
import { faqJsonLd, restaurantJsonLd, toJson } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: meta.path },
  openGraph: {
    type: "website",
    url: meta.path,
    siteName: business.name,
    locale: "en_AU",
    title: meta.title,
    description: meta.description,
    // The image comes from app/private-dining/opengraph-image.tsx
  },
  twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
};

const aud = (n: number) => `A$${n.toLocaleString("en-AU")}`;

export default function PrivateDiningPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJson(restaurantJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJson(faqJsonLd) }}
      />

      <header className="bg-charcoal text-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="font-serif text-lg font-semibold">Casa Lucia</span>
          <a
            href={`tel:${business.phoneHref}`}
            className="rounded-full px-3 py-2 text-sm font-medium underline-offset-4 hover:underline"
          >
            Call {business.phoneDisplay}
          </a>
        </div>
      </header>

      <main id="main" className="pb-24 md:pb-0">
        {/* Hero */}
        <section className="bg-terracotta-dark text-cream">
          <div className="mx-auto max-w-6xl px-4 py-14 md:py-24">
            <p className="text-sm font-semibold uppercase tracking-widest text-cream/90">
              {hero.eyebrow}
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl font-semibold leading-tight md:text-6xl">
              {hero.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed">{hero.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#enquire"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-cream px-7 py-3 text-base font-semibold text-charcoal hover:bg-white"
              >
                {hero.cta}
              </a>
              <a
                href="#spaces"
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-cream px-7 py-3 text-base font-semibold hover:bg-cream/10"
              >
                {hero.secondaryCta}
              </a>
            </div>
            <ul className="mt-10 flex flex-col gap-2 text-sm font-medium sm:flex-row sm:gap-8">
              {hero.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span aria-hidden="true">✦</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Spaces */}
        <section id="spaces" className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">Three spaces, one kitchen</h2>
          <p className="mt-3 max-w-2xl text-lg">
            Pick the room that fits your guest list. Every space is served by the same kitchen and cellar.
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {spaces.map((s, i) => (
              <article key={s.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                <Image
                  src={s.image}
                  alt={s.imageAlt}
                  width={800}
                  height={600}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  unoptimized
                  priority={i === 0}
                  className="h-auto w-full"
                />
                <div className="p-6">
                  <p className="text-sm font-semibold uppercase tracking-wider text-olive">{s.tagline}</p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold">{s.name}</h3>
                  <p className="mt-3 leading-relaxed">{s.description}</p>
                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-cream-dark pt-4">
                    <div>
                      <dt className="text-sm text-charcoal/80">Seated</dt>
                      <dd className="text-2xl font-semibold">{s.seated}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-charcoal/80">Standing</dt>
                      <dd className="text-2xl font-semibold">{s.standing}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm font-medium">{s.notes}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Set menus */}
        <section id="menus" className="bg-olive text-cream">
          <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">Set menus</h2>
            <p className="mt-3 max-w-2xl text-lg">
              Northern Italian cooking: handmade pasta, wood-fired mains, Italian and NSW wines. Prices are per guest.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {setMenus.map((m) => (
                <article key={m.name} className="rounded-2xl bg-cream p-6 text-charcoal">
                  <h3 className="font-serif text-2xl font-semibold">{m.name}</h3>
                  <p className="mt-2 text-4xl font-semibold text-terracotta-dark">
                    {aud(m.price)}
                    <span className="ml-1 text-base font-medium text-charcoal/80">per guest</span>
                  </p>
                  <p className="mt-3 font-medium">{m.includes}</p>
                  {m.note && <p className="mt-1 text-sm">{m.note}</p>}
                </article>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-base leading-relaxed">{pricing.summary}</p>
            <p className="mt-2 max-w-3xl text-base leading-relaxed">
              Vegetarian, vegan and gluten-free versions of every set menu, with 5 days&apos; notice.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-14 md:py-20">
          <h2 className="font-serif text-3xl font-semibold md:text-4xl">Questions we often hear</h2>
          <div className="mt-8 divide-y divide-charcoal/15 border-y border-charcoal/15">
            {faqs.map((f) => (
              <details key={f.question} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {f.question}
                  <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 pr-8 leading-relaxed">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Enquiry */}
        <section id="enquire" className="bg-cream-dark">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-5 md:py-20">
            <div className="md:col-span-2">
              <h2 className="font-serif text-3xl font-semibold md:text-4xl">Enquire about your event</h2>
              <p className="mt-3 text-lg">
                Share a few details and the events team will reply within 1 business day. No payment is taken at this stage.
              </p>
              <address className="mt-8 not-italic leading-relaxed">
                <p className="font-semibold">{business.name}</p>
                <p>
                  {business.streetAddress}, {business.locality} {business.region} {business.postalCode}, Australia
                </p>
                <p className="mt-2">
                  <a className="font-semibold underline underline-offset-4" href={`tel:${business.phoneHref}`}>
                    {business.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a className="font-semibold underline underline-offset-4" href={`mailto:${business.email}`}>
                    {business.email}
                  </a>
                </p>
              </address>
              <h3 className="mt-8 font-semibold">Opening hours</h3>
              <ul className="mt-2 space-y-1">
                {hours.map((h) => (
                  <li key={h.label}>
                    <span className="font-medium">{h.label}:</span> {h.display}
                  </li>
                ))}
                <li>
                  <span className="font-medium">Mon:</span> closed
                </li>
              </ul>
            </div>
            <div className="md:col-span-3">
              <EnquiryForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-charcoal px-4 py-8 pb-28 text-center text-sm text-cream md:pb-8">
        <p>
          © {business.name}. Opened {business.opened} by chef and owner {business.founder}.
        </p>
        <p className="mt-1">This is a fictional restaurant created for a practical test.</p>
      </footer>

      {/* Sticky mobile enquiry button */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-charcoal/10 bg-cream/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <a
          href="#enquire"
          className="flex min-h-12 w-full items-center justify-center rounded-full bg-terracotta-dark px-6 text-base font-semibold text-cream"
        >
          {hero.cta}
        </a>
      </div>
    </>
  );
}
