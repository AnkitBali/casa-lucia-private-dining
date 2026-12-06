import type { Metadata } from "next";
import Image from "next/image";
import EnquiryForm from "@/components/EnquiryForm";
import {
  business,
  faqs,
  hero,
  hours,
  intro,
  kitchen,
  meta,
  pricing,
  setMenus,
  spaces,
} from "@/lib/content";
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
const fullAddress = `${business.streetAddress}, ${business.locality} ${business.region} ${business.postalCode}`;

const btnPrimary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-terracotta-dark px-7 py-3 text-base font-semibold text-cream transition-colors hover:bg-terracotta";

/** Small decorative divider: a line, a diamond, a line. */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-10 bg-current opacity-50" />
      <span className="size-1.5 rotate-45 bg-current" />
      <span className="h-px w-10 bg-current opacity-50" />
    </div>
  );
}

function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className={`font-serif text-2xl font-semibold ${light ? "text-cream" : "text-charcoal"}`}>
        Casa Lucia
      </span>
      <span className={`eyebrow mt-1 !text-[0.6rem] ${light ? "text-cream/80" : "text-charcoal/70"}`}>
        Ristorante · Est. {business.opened}
      </span>
    </span>
  );
}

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

      {/* ---------- Hero ---------- */}
      <header className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-charcoal text-cream">
        <Image
          src={hero.image}
          alt={hero.imageAlt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/* Darken for legible text: stronger at the bottom-left, where the copy sits */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal via-charcoal/70 to-charcoal/30 md:bg-gradient-to-r md:from-charcoal/95 md:via-charcoal/65 md:to-charcoal/10"
        />

        <nav aria-label="Main" className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
          <Wordmark light />
          <div className="flex items-center gap-6 text-sm font-medium">
            <a href="#spaces" className="hidden hover:underline md:inline">Spaces</a>
            <a href="#menus" className="hidden hover:underline md:inline">Set menus</a>
            <a href="#faq" className="hidden hover:underline md:inline">FAQ</a>
            <a
              href={`tel:${business.phoneHref}`}
              className="rounded-full border border-cream/60 px-4 py-2 hover:bg-cream hover:text-charcoal"
            >
              <span className="sr-only">Call </span>
              {business.phoneDisplay}
            </a>
          </div>
        </nav>

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-5 pb-10 pt-16 md:justify-center md:pb-16">
          <p className="eyebrow flex items-center gap-3 text-cream/90">
            <span aria-hidden="true" className="h-px w-8 bg-terracotta" />
            {hero.eyebrow}
          </p>
          <h1 className="mt-5 max-w-3xl font-serif text-[2.6rem] font-medium leading-[1.05] tracking-tight md:text-7xl">
            {hero.title}{" "}
            <em className="font-normal text-[#f0c6a8]">{hero.titleAccent}</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/90">{hero.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#enquire" className={btnPrimary}>
              {hero.cta}
            </a>
            <a
              href="#spaces"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-cream/70 px-7 py-3 text-base font-semibold hover:bg-cream hover:text-charcoal"
            >
              {hero.secondaryCta}
            </a>
          </div>

          <ul className="mt-12 grid max-w-2xl grid-cols-3 divide-x divide-cream/25 border-t border-cream/25 pt-6">
            {hero.stats.map((s) => (
              <li key={s.label} className="px-3 first:pl-0">
                <span className="block font-serif text-2xl md:text-4xl">{s.value}</span>
                <span className="mt-1 block text-xs leading-snug text-cream/80 md:text-sm">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <main id="main" className="pb-24 md:pb-0">
        {/* ---------- Intro ---------- */}
        <section aria-label="About Casa Lucia" className="mx-auto max-w-3xl px-5 py-20 text-center md:py-28">
          <Ornament className="text-terracotta" />
          <p className="eyebrow mt-6 text-terracotta-dark">{intro.kicker}</p>
          <p className="mt-6 font-serif text-2xl leading-snug md:text-[2rem]">{intro.text}</p>
        </section>

        {/* ---------- Spaces ---------- */}
        <section id="spaces" aria-labelledby="spaces-title" className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
          <div className="max-w-2xl">
            <p className="eyebrow text-terracotta-dark">The spaces</p>
            <h2 id="spaces-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
              Three rooms, <em className="font-normal">one kitchen.</em>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-charcoal/85">
              Pick the room that fits your guest list. Every space is served by the same kitchen and cellar.
            </p>
          </div>

          <div className="mt-14 space-y-20 md:space-y-28">
            {spaces.map((s, i) => (
              <article
                key={s.id}
                className="grid items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                <div className={`relative md:col-span-7 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                    <Image
                      src={s.image}
                      alt={s.imageAlt}
                      fill
                      sizes="(min-width: 1152px) 640px, (min-width: 768px) 58vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  {/* Offset frame for a printed-photo feel */}
                  <div
                    aria-hidden="true"
                    className={`absolute -bottom-3 -z-10 hidden h-full w-full border border-terracotta/60 md:block ${
                      i % 2 === 1 ? "-left-3" : "-right-3"
                    }`}
                  />
                </div>

                <div className="md:col-span-5">
                  <p className="font-serif text-5xl text-terracotta/80" aria-hidden="true">
                    0{i + 1}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-medium md:text-4xl">{s.name}</h3>
                  <p className="mt-1 font-serif text-lg italic text-olive">{s.tagline}</p>
                  <p className="mt-5 leading-relaxed text-charcoal/90">{s.description}</p>

                  <dl className="mt-6 grid grid-cols-2 border-y border-charcoal/15">
                    <div className="py-4 pr-4">
                      <dt className="eyebrow text-charcoal/70">Seated</dt>
                      <dd className="mt-1 font-serif text-4xl">{s.seated}</dd>
                    </div>
                    <div className="border-l border-charcoal/15 py-4 pl-6">
                      <dt className="eyebrow text-charcoal/70">Standing</dt>
                      <dd className="mt-1 font-serif text-4xl">{s.standing}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm font-medium text-charcoal/80">{s.notes}</p>
                  <a
                    href="#enquire"
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-terracotta-dark underline decoration-terracotta/40 underline-offset-8 hover:decoration-terracotta"
                  >
                    Enquire about {s.name}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Kitchen band ---------- */}
        <section aria-label="Our kitchen" className="relative isolate overflow-hidden bg-charcoal text-cream">
          <Image
            src={kitchen.image}
            alt={kitchen.imageAlt}
            fill
            sizes="100vw"
            className="-z-10 object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-charcoal/65" />
          <div className="mx-auto max-w-6xl px-5 py-24 md:py-36">
            <ul className="space-y-2 font-serif text-3xl leading-tight md:text-6xl">
              {kitchen.lines.map((l) => (
                <li key={l}>
                  {l.split(",")[0]},<em className="font-normal text-[#f0c6a8]">{l.split(",")[1]}</em>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Set menus ---------- */}
        <section id="menus" aria-labelledby="menus-title" className="bg-olive-dark text-cream">
          <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow text-cream/80">Set menus</p>
              <h2 id="menus-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
                Choose a menu. <em className="font-normal">We&apos;ll do the rest.</em>
              </h2>
              <p className="mt-4 text-lg text-cream/85">
                Northern Italian cooking, shared antipasti to start. Prices are per guest.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {setMenus.map((m) => (
                <article
                  key={m.name}
                  className="bg-cream p-2 text-charcoal"
                >
                  {/* Inset rule, like a printed menu card */}
                  <div className="flex h-full flex-col items-center border border-terracotta/40 px-6 py-10 text-center">
                    {m.note && m.name === "Pranzo" ? (
                      <p className="eyebrow text-terracotta-dark">{m.note}</p>
                    ) : (
                      <p className="eyebrow text-terracotta-dark">
                        {m.name === "Degustazione" ? "Tasting" : "Dinner"}
                      </p>
                    )}
                    <h3 className="mt-3 font-serif text-3xl font-medium">{m.name}</h3>
                    <Ornament className="mt-5 text-terracotta" />
                    <p className="mt-5 font-serif text-5xl">{aud(m.price)}</p>
                    <p className="mt-1 text-sm text-charcoal/75">per guest</p>
                    <p className="mt-6 text-base font-medium">{m.includes}</p>
                    {m.name === "Degustazione" && m.note && (
                      <p className="mt-2 text-sm italic text-charcoal/80">{m.note}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <dl className="mx-auto mt-14 grid max-w-4xl gap-8 border-t border-cream/25 pt-10 text-sm leading-relaxed md:grid-cols-3">
              <div>
                <dt className="eyebrow text-cream/75">Minimum spend</dt>
                <dd className="mt-2">
                  La Cantina: {aud(pricing.minSpendWeekend)} on Friday and Saturday nights, {aud(pricing.minSpendOther)} at other times.
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-cream/75">Deposit</dt>
                <dd className="mt-2">A {pricing.depositPercent}% deposit confirms your booking.</dd>
              </div>
              <div>
                <dt className="eyebrow text-cream/75">Dietary needs</dt>
                <dd className="mt-2">
                  Vegetarian, vegan and gluten-free versions of every set menu, with 5 days&apos; notice.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow text-terracotta-dark">Good to know</p>
              <h2 id="faq-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
                Questions, <em className="font-normal">answered.</em>
              </h2>
              <p className="mt-4 leading-relaxed text-charcoal/85">
                Something else on your mind? Call us on{" "}
                <a className="font-semibold underline underline-offset-4" href={`tel:${business.phoneHref}`}>
                  {business.phoneDisplay}
                </a>
                .
              </p>
            </div>
            <div className="divide-y divide-charcoal/15 border-y border-charcoal/15 md:col-span-8">
              {faqs.map((f) => (
                <details key={f.question} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full border border-charcoal/30 text-lg transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-prose pr-12 leading-relaxed text-charcoal/90">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Enquiry ---------- */}
        <section id="enquire" aria-labelledby="enquire-title" className="bg-terracotta-dark text-cream">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-12 md:py-28">
            <div className="md:col-span-5">
              <p className="eyebrow text-cream/80">Enquire</p>
              <h2 id="enquire-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
                Let&apos;s plan <em className="font-normal">your table.</em>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-cream/90">
                Share a few details and the events team will reply within 1 business day. No payment is taken at this stage.
              </p>

              <ol className="mt-10 space-y-5">
                {[
                  "Send your enquiry",
                  "We reply within 1 business day with availability",
                  "A 20% deposit confirms your booking",
                ].map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-cream/50 font-serif">
                      {i + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="md:col-span-7">
              <EnquiryForm />
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="bg-charcoal text-cream">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-3">
          <div>
            <Wordmark light />
            <p className="mt-4 text-sm leading-relaxed text-cream/80">
              Northern Italian. Opened in {business.opened} by chef and owner {business.founder}.
            </p>
          </div>
          <address className="not-italic text-sm leading-relaxed">
            <p className="eyebrow text-cream/70">Find us</p>
            <p className="mt-3">{business.name}</p>
            <p>{fullAddress}, Australia</p>
            <p className="mt-3">
              <a className="underline underline-offset-4" href={`tel:${business.phoneHref}`}>
                {business.phoneDisplay}
              </a>
            </p>
            <p>
              <a className="underline underline-offset-4" href={`mailto:${business.email}`}>
                {business.email}
              </a>
            </p>
          </address>
          <div className="text-sm leading-relaxed">
            <p className="eyebrow text-cream/70">Opening hours</p>
            <ul className="mt-3 space-y-1">
              {hours.map((h) => (
                <li key={h.label}>
                  <span className="inline-block w-20 font-medium">{h.label}</span>
                  {h.display}
                </li>
              ))}
              <li>
                <span className="inline-block w-20 font-medium">Mon</span>
                Closed
              </li>
            </ul>
          </div>
        </div>
        <p className="border-t border-cream/15 px-5 py-5 pb-28 text-center text-xs text-cream/70 md:pb-5">
          Casa Lucia is a fictional restaurant created for a practical test. Photos from Unsplash.
        </p>
      </footer>

      {/* Sticky mobile enquiry button, always in thumb reach */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-charcoal/10 bg-cream/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <a href="#enquire" className={`${btnPrimary} w-full`}>
          {hero.cta}
        </a>
      </div>
    </>
  );
}
