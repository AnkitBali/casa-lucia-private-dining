import type { Metadata } from "next";
import Image from "next/image";
import EnquiryForm from "@/components/EnquiryForm";
import StickyHeader from "@/components/StickyHeader";
import ThemeToggle from "@/components/ThemeToggle";
import { business, hours } from "@/lib/content";
import { getPageContent } from "@/lib/getContent";
import { faqJsonLd, restaurantJsonLd, toJson } from "@/lib/jsonld";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getPageContent();
  return {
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
    // The image comes from app/private-dining/opengraph-image.jpg (static, under 40 KB)
  },
  twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

const aud = (n: number) => `A$${n.toLocaleString("en-AU")}`;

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

/** Simple line icons for the "Good to know" tiles. */
function Icon({ name }: { name: "kids" | "parking" | "access" | "cake" }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      {name === "kids" && (
        <g {...p}><circle cx="12" cy="6" r="2.5" /><path d="M12 9v6m0 0-3 5m3-5 3 5M7 11h10" /></g>
      )}
      {name === "parking" && (
        <g {...p}><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M10 17V7h3a3 3 0 0 1 0 6h-3" /></g>
      )}
      {name === "access" && (
        <g {...p}><circle cx="11" cy="4.5" r="1.8" /><path d="M11 7v6h5l2 5" /><path d="M8 10a5 5 0 1 0 6.5 7" /></g>
      )}
      {name === "cake" && (
        <g {...p}><path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z" /><path d="M4 15c2 1.5 4 1.5 5.3 0 1.4 1.5 3.6 1.5 5 0 1.4 1.5 3.7 1.5 5.7 0" /><path d="M12 11V7" /><path d="M12 3.5c.8.9.8 1.8 0 2.5-.8-.7-.8-1.6 0-2.5z" /></g>
      )}
    </svg>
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

export default async function PrivateDiningPage() {
  const content = await getPageContent();
  const { hero, intro, kitchen, spaces, setMenus, pricing, faqs, goodToKnow, photos } = content;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJson(restaurantJsonLd(content)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJson(faqJsonLd(content)) }}
      />

      {/* ---------- Sticky header ---------- */}
      <StickyHeader>
        <nav
          aria-label="Main"
          className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 transition-[padding] duration-300 md:py-5 md:group-data-[scrolled=true]:py-3"
        >
          <a href="#" aria-label="Casa Lucia, back to top" className="rounded-sm">
            <Wordmark light />
          </a>
          <div className="flex items-center gap-2 text-sm font-medium md:gap-6">
            <a href="#spaces" className="hidden hover:underline md:inline">Spaces</a>
            <a href="#menus" className="hidden hover:underline md:inline">Set menus</a>
            <a href="#faq" className="hidden hover:underline md:inline">FAQ</a>
            <a
              href={`tel:${business.phoneHref}`}
              className="rounded-full border border-cream/60 px-3 py-2 hover:bg-cream hover:text-charcoal md:px-4"
            >
              <span className="sr-only">Call </span>
              {business.phoneDisplay}
            </a>
            {/* Desktop: the main action joins the bar once the hero button scrolls away */}
            <a
              href="#enquire"
              className="hidden rounded-full bg-terracotta-dark px-5 py-2 font-semibold text-cream hover:bg-terracotta md:group-data-[scrolled=true]:inline-flex"
            >
              Enquire
            </a>
            <ThemeToggle />
          </div>
        </nav>
      </StickyHeader>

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

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-5 pb-10 pt-28 md:justify-center md:pb-16">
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
          <p className="eyebrow mt-6 text-accent">{intro.kicker}</p>
          <p className="mt-6 font-serif text-2xl leading-snug md:text-[2rem]">{intro.text}</p>
        </section>

        {/* ---------- Spaces ---------- */}
        <section id="spaces" aria-labelledby="spaces-title" className="mx-auto max-w-6xl px-5 pb-20 md:pb-28">
          <div className="max-w-2xl">
            <p className="eyebrow text-accent">The spaces</p>
            <h2 id="spaces-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
              Three rooms, <em className="font-normal">one kitchen.</em>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink/85">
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
                  <p className="mt-1 font-serif text-lg italic text-accent-2">{s.tagline}</p>
                  <p className="mt-5 leading-relaxed text-ink/90">{s.description}</p>

                  <dl className="mt-6 grid grid-cols-2 border-y border-ink/15">
                    <div className="py-4 pr-4">
                      <dt className="eyebrow text-ink/70">Seated</dt>
                      <dd className="mt-1 font-serif text-4xl">{s.seated}</dd>
                    </div>
                    <div className="border-l border-ink/15 py-4 pl-6">
                      <dt className="eyebrow text-ink/70">Standing</dt>
                      <dd className="mt-1 font-serif text-4xl">{s.standing}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-sm font-medium text-ink/80">{s.notes}</p>
                  <a
                    href="#enquire"
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-accent underline decoration-terracotta/40 underline-offset-8 hover:decoration-terracotta"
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

        {/* ---------- Set menus: arched photo + printed menu ---------- */}
        <section id="menus" aria-labelledby="menus-title" className="relative overflow-hidden bg-olive-dark text-cream">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-12 md:gap-16 md:py-28">
            <div className="md:col-span-5">
              <div className="md:sticky md:top-10">
                <p className="eyebrow text-cream/80">Set menus</p>
                <h2 id="menus-title" className="mt-3 font-serif text-4xl font-medium leading-tight md:text-5xl">
                  Choose a menu. <em className="font-normal text-[#f0c6a8]">We&apos;ll do the rest.</em>
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-cream/85">
                  Northern Italian cooking, with shared antipasti to start. Prices are per guest.
                </p>
                {/* Arch: a nod to the doorways of an Italian trattoria */}
                <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-t-full border-4 border-cream/15 md:block">
                  <Image src={photos.menus.src} alt={photos.menus.alt} fill sizes="(min-width: 1152px) 420px, 38vw" className="object-cover" />
                </div>
              </div>
            </div>

            {/* min-w-0: lets the card shrink to the column instead of being pushed wider by the long menu names */}
            <div className="min-w-0 md:col-span-7">
              {/* The menu card, styled like a printed menu */}
              <div className="bg-cream p-2 text-charcoal shadow-2xl shadow-black/30">
                <div className="border border-terracotta/40 px-4 py-10 min-[400px]:px-6 md:px-12 md:py-14">
                  <p className="text-center font-serif text-sm italic text-charcoal/75">Casa Lucia · Private dining</p>
                  <Ornament className="mt-4 text-terracotta" />
                  <ul className="mt-8 space-y-10">
                    {setMenus.map((m) => (
                      <li key={m.name}>
                        <p className="eyebrow text-terracotta-dark">{m.label}</p>
                        <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
                          <h3 className="font-serif text-2xl font-medium min-[400px]:text-3xl md:text-4xl">{m.name}</h3>
                          <span aria-hidden="true" className="mb-2 min-w-6 flex-1 border-b-2 border-dotted border-charcoal/25" />
                          <p className="font-serif text-2xl min-[400px]:text-3xl md:text-4xl">
                            {aud(m.price)}
                            <span className="sr-only"> per guest</span>
                          </p>
                        </div>
                        <p className="mt-2 font-serif text-lg italic text-charcoal/85">{m.includes}</p>
                        {m.note && <p className="mt-1 text-sm text-charcoal/75">{m.note}</p>}
                      </li>
                    ))}
                  </ul>
                  <Ornament className="mt-10 text-terracotta" />
                  <p className="mt-4 text-center text-sm text-charcoal/75">All prices per guest, in Australian dollars.</p>
                </div>
              </div>

              <dl className="mt-10 grid gap-6 text-sm leading-relaxed sm:grid-cols-3">
                <div className="border-l-2 border-[#f0c6a8]/60 pl-4">
                  <dt className="eyebrow text-cream/75">Minimum spend</dt>
                  <dd className="mt-2">
                    La Cantina: {aud(pricing.minSpendWeekend)} Fri and Sat nights, {aud(pricing.minSpendOther)} other times.
                  </dd>
                </div>
                <div className="border-l-2 border-[#f0c6a8]/60 pl-4">
                  <dt className="eyebrow text-cream/75">Deposit</dt>
                  <dd className="mt-2">A {pricing.depositPercent}% deposit confirms your booking.</dd>
                </div>
                <div className="border-l-2 border-[#f0c6a8]/60 pl-4">
                  <dt className="eyebrow text-cream/75">Dietary needs</dt>
                  <dd className="mt-2">Vegetarian, vegan and gluten-free versions of every menu, with 5 days&apos; notice.</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ---------- Good to know: icon tiles ---------- */}
        <section aria-labelledby="gtk-title" className="border-b border-ink/10 bg-surface-2">
          <div className="mx-auto max-w-6xl px-5 py-14 md:py-16">
            <h2 id="gtk-title" className="sr-only">Good to know</h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {goodToKnow.map((g) => (
                <li key={g.title} className="flex flex-col items-start gap-3 md:flex-row md:gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-terracotta-dark text-cream">
                    <Icon name={g.icon} />
                  </span>
                  <span>
                    <span className="block font-serif text-xl">{g.title}</span>
                    <span className="mt-1 block text-sm leading-snug text-ink/80">{g.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="md:sticky md:top-10">
                <p className="eyebrow text-accent">Questions</p>
                <h2 id="faq-title" className="mt-3 font-serif text-4xl font-medium md:text-5xl">
                  Before you <em className="font-normal">book.</em>
                </h2>
                <p className="mt-4 leading-relaxed text-ink/85">
                  Something else on your mind? Call us on{" "}
                  <a className="font-semibold underline underline-offset-4" href={`tel:${business.phoneHref}`}>
                    {business.phoneDisplay}
                  </a>
                  .
                </p>
              </div>
            </div>
            <div className="md:col-span-8">
              {faqs.map((f, i) => (
                <details key={f.question} className="group border-t border-ink/15 py-6 last:border-b">
                  <summary className="flex min-h-11 cursor-pointer list-none items-baseline gap-5 [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="w-8 shrink-0 font-serif text-sm text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-serif text-xl md:text-2xl">{f.question}</span>
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center self-center rounded-full border border-ink/30 text-lg transition-all group-open:rotate-45 group-open:border-terracotta group-open:bg-terracotta-dark group-open:text-cream"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-prose pl-[3.25rem] pr-12 leading-relaxed text-ink/90">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Enquiry ---------- */}
        <section id="enquire" aria-labelledby="enquire-title" className="relative isolate overflow-hidden bg-terracotta-dark text-cream">
          {/* Soft warm glow behind the form */}
          <div aria-hidden="true" className="absolute -right-40 -top-40 -z-10 size-[36rem] rounded-full bg-terracotta opacity-60 blur-3xl" />
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-12 md:py-28">
            <div className="md:col-span-5">
              <p className="eyebrow text-cream/80">Enquire</p>
              <h2 id="enquire-title" className="mt-3 font-serif text-4xl font-medium md:text-6xl">
                Let&apos;s plan <em className="font-normal text-[#f6d5bd]">your table.</em>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-cream/90">
                Share a few details and the events team will reply within 1 business day. No payment is taken at this stage.
              </p>

              <ol className="mt-10 space-y-5">
                {[
                  "Send your enquiry",
                  "We reply within 1 business day with availability",
                  `A ${pricing.depositPercent}% deposit confirms your booking`,
                ].map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-cream/50 font-serif text-lg">
                      {i + 1}
                    </span>
                    <span className="pt-1.5">{step}</span>
                  </li>
                ))}
              </ol>

              <div className="relative mt-12 hidden aspect-[4/3] overflow-hidden rounded-t-full border-4 border-cream/15 md:block">
                <Image src={photos.enquiry.src} alt={photos.enquiry.alt} fill sizes="(min-width: 1152px) 420px, 38vw" className="object-cover" />
              </div>

              <p className="mt-8 text-sm text-cream/85">
                Prefer to talk?{" "}
                <a className="font-semibold underline underline-offset-4" href={`tel:${business.phoneHref}`}>
                  {business.phoneDisplay}
                </a>{" "}
                or{" "}
                <a className="font-semibold underline underline-offset-4" href={`mailto:${business.email}`}>
                  {business.email}
                </a>
              </p>
            </div>
            <div className="md:col-span-7">
              <EnquiryForm spaces={spaces.map(({ id, name, seated, standing }) => ({ id, name, seated, standing }))} />
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="relative overflow-hidden border-t border-cream/10 bg-charcoal text-cream">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-10 pt-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/80">
              Northern Italian in Neutral Bay. Opened in {business.opened} by chef and owner {business.founder}.
            </p>
            <a href="#enquire" className={`${btnPrimary} mt-6 hidden md:inline-flex`}>
              {hero.cta}
            </a>
          </div>
          <address className="not-italic text-sm leading-relaxed md:col-span-3">
            <p className="eyebrow text-cream/70">Find us</p>
            <p className="mt-3">{business.streetAddress}</p>
            <p>
              {business.locality} {business.region} {business.postalCode}
            </p>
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
          <div className="text-sm leading-relaxed md:col-span-4">
            <p className="eyebrow text-cream/70">Opening hours</p>
            <ul className="mt-3 space-y-1">
              {hours.map((h) => (
                <li key={h.label} className="flex gap-4">
                  <span className="w-16 shrink-0 font-medium">{h.label}</span>
                  {h.display}
                </li>
              ))}
              <li className="flex gap-4">
                <span className="w-16 shrink-0 font-medium">Mon</span>
                Closed
              </li>
            </ul>
          </div>
        </div>
        {/* Oversized wordmark as a sign-off (text comes from CSS ::before) */}
        <div
          aria-hidden="true"
          className="footer-wordmark select-none whitespace-nowrap text-center font-serif text-[22vw] leading-[0.8] text-cream/[0.06] md:text-[15rem]"
        />
        <p className="border-t border-cream/15 px-5 py-5 pb-28 text-center text-xs text-cream/70 md:pb-5">
          Casa Lucia is a fictional restaurant created for a practical test. Photos from Unsplash.
        </p>
      </footer>

      {/* Sticky mobile enquiry button, always in thumb reach */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <a href="#enquire" className={`${btnPrimary} w-full`}>
          {hero.cta}
        </a>
      </div>
    </>
  );
}
