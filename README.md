# Casa Lucia: private dining landing page

Landing page for the fictional Casa Lucia Ristorante (Neutral Bay, Sydney), built for the Hupik Web Developer Practical Test.
Page: `/private-dining` (the home page `/` redirects there).

- **Live URL:** https://casa-lucia-private-dining.vercel.app/private-dining
- **Repo:** https://github.com/AnkitBali/casa-lucia-private-dining
- **Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `next/font`, `next/image`

```bash
npm install
npm run dev     # http://localhost:3000/private-dining
npm run build && npm start
```

## Where to edit copy

All copy and business facts (spaces, set menus, FAQs, hours, contact details, page title and description) live in
[`lib/content.ts`](lib/content.ts). The visible page, the FAQ schema and the Restaurant schema all read from it, so they cannot drift apart.

Optional env vars: `NEXT_PUBLIC_SITE_URL` (canonical origin; defaults to the Vercel production URL) and `NEXT_PUBLIC_GTM_ID` (defaults to `GTM-XXXXXXX`).

## What is built

| Requirement | Where |
|---|---|
| Content in server HTML | Static prerender; page is a Server Component, only the form is a client component |
| Metadata, canonical, Open Graph | `app/private-dining/page.tsx` (Metadata API) + `opengraph-image.tsx` |
| JSON-LD (Restaurant, FAQPage) | `lib/jsonld.ts`; Offer entries for the three set menus (real per-guest AUD prices) |
| sitemap.xml, robots.txt | `app/sitemap.ts`, `app/robots.ts` |
| Enquiry form | `components/EnquiryForm.tsx`, Server Action in `app/private-dining/actions.ts`, shared rules in `lib/validation.ts` |
| Lead tracking | `generate_lead` pushed to `window.dataLayer` with `space` and `guests` on success; GTM loads with `lazyOnload` |
| Mobile first | Checked at 375px, no horizontal scroll; sticky "Enquire" bar on phones |

Form rules beyond the brief: guests cannot exceed the chosen space's standing capacity, and whole-restaurant hire only accepts Sundays and Mondays. A hidden honeypot field catches simple bots. Enquiries are logged on the server with `console.log`.

## Design (Part 2)

Designed with Claude, iterating directly in the browser at 375px and 1440px. Screenshots of the result:

| Desktop | Mobile |
|---|---|
| [Hero](design/desktop-hero.jpg) · [Full page](design/desktop-full.jpg) | [Hero](design/mobile-hero.jpg) · [Full page](design/mobile-full.jpg) |

![Desktop hero](design/desktop-hero.jpg)

The top of the page is a full-bleed photo of one long, candlelit table with the headline "Private dining in North Sydney", because that is the exact search we want to win and the photo answers "what will my night look like?" in one glance. The enquiry button sits in the first screen next to three facts people check before they enquire: capacity (24–90 guests), starting price (A$85 per guest) and reply time (1 business day). Below that, the page follows the order people decide in: which room fits my group, what will we eat and what will it cost, what about kids, dietary needs and parking. Every room has its own "Enquire" link, a sticky button on phones keeps the form one tap away, and the form panel lists the three booking steps so nobody has to guess what happens after they press send.

Brand: terracotta, olive, cream and charcoal only. Fraunces (serif, with italics for warmth) for headings and Inter for body text, both through `next/font`. For text and buttons I use a darker terracotta (`#8F3F1D`) because the brand terracotta on cream is just under the 4.5:1 WCAG AA contrast ratio. The brand terracotta stays on rules, numerals and ornaments.

## Write-up

### 1. Static or server rendering?
Static. The content never changes per visitor, so the page is prerendered at build time and served from the CDN: fastest possible TTFB, nothing to wait on, and every crawler gets full HTML. Only the form hydrates. The form's date `min` is set after mount so the build date is not baked into static HTML.

### 2. PageSpeed scores
Mobile, on the live Vercel URL ([full report](https://pagespeed.web.dev/analysis/https-casa-lucia-private-dining-vercel-app-private-dining/a24jngbe6iqradsx0yv9dv?form_factor=mobile)):

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| **98** | **100** | **100** | **100** |

FCP 1.0 s · LCP 1.0 s · TBT 50 ms · CLS 0

![PageSpeed Insights mobile scores](design/pagespeed-mobile.jpg)

The two changes that helped speed most:
1. **Static prerender with a Server Component page.** The HTML is built once and served from Vercel's CDN, and only the form ships JavaScript. Nothing waits on a server or a client fetch before the content paints.
2. **Keeping the critical path clean.** The hero photo goes through `next/image` with `priority` and `fetchPriority="high"`, so it is preloaded in AVIF/WebP at the right width. Fonts are self-hosted by `next/font` (no request to Google Fonts), and GTM loads with `lazyOnload` after the page is idle, so it never competes with LCP.

### 3. How crawlers can read it
- **Raw HTML:** fetched the live page with `curl` (no JavaScript) and checked that the headings, spaces, set menus, all 8 FAQs, the address and the phone number are in the response.
- **Schema:** ran the live URL through the [Schema Markup Validator](https://validator.schema.org/#url=https%3A%2F%2Fcasa-lucia-private-dining.vercel.app%2Fprivate-dining): Restaurant and FAQPage both have **0 errors and 0 warnings**. I also checked that the 8 FAQ schema entries match the 8 visible questions, because both are generated from `lib/content.ts`.
- **Crawl files:** `/robots.txt` allows everything and points to `/sitemap.xml`, which lists the canonical `/private-dining` URL. The canonical and Open Graph URLs use the production domain.
- **AI assistants:** these mostly read raw HTML and don't run JavaScript, so the curl check is the one that matters for them. The answers they need (rooms, capacities, prices, minimum spend, address, hours) are plain text in the HTML and in the schema.

![Schema Markup Validator: 0 errors, 0 warnings](design/schema-validator.jpg)

### 4. AI tools
Claude Code wrote the first pass of the scaffold, content file, schema and form. One correction: it first exported an `initialState` constant from the `"use server"` actions file, which broke at prerender because server-action files may only export async functions; I moved the constant into the client component. It also used `new Date()` during prerender for the date input `min`, which the build flagged; I moved that into an effect. In the redesign it labelled Classico as a "Dinner" menu, which the brief never says; I replaced it with a plain gloss of the name. It also left the form labels inheriting cream text on a white card, so they were invisible, which I caught in the browser.

### 5. If Casa Lucia already had a slow WordPress site
1. **Hosting, caching and TTFB:** page caching, PHP version, a CDN in front, database/object cache.
2. **Plugins and theme weight:** audit and remove unused plugins, page-builder bloat, render-blocking CSS/JS, and third-party tags.
3. **Images and fonts:** compress, serve WebP/AVIF at the right sizes, lazy-load below the fold, preload the hero image, self-host fonts.

## Photo credits

All photos are from [Unsplash](https://unsplash.com), free to use under the Unsplash licence. They are stand-ins, not photos of Casa Lucia.

| Used for | Photo | Photographer |
|---|---|---|
| Hero | [Long dining table with festive flowers](https://unsplash.com/photos/long-dining-table-with-festive-flowers-fb0_wj2MZk4) | M F |
| La Cantina | [A long narrow room filled with lots of bottles](https://unsplash.com/photos/a-long-narrow-room-filled-with-lots-of-bottles-mpfXEaWfdoQ) | Amin Zabardast |
| Terrazza | [Outdoor cafe with string lights at dusk](https://unsplash.com/photos/outdoor-cafe-with-string-lights-at-dusk-nFRRqDEkzMs) | Nikita Kulikov |
| Whole restaurant | [A long table with candles and flowers on it](https://unsplash.com/photos/a-long-table-with-candles-and-flowers-on-it-ZueZt8hMdvw) | Tetiana Thiel |
| Kitchen band | [Person sheeting dough](https://unsplash.com/photos/person-sheeting-dough-4nXkhLCrkLo) | Jorge Zapata |

## Notes and assumptions

- "Neutral Bay" is the address; copy says North Sydney because that is what people search, and the brief's own target phrase.
- No facts were added beyond the brief. The Event schema is deliberately omitted: there are no dated events to describe accurately.
- Set-menu labels (Lunch, Classic, Tasting) are English glosses of the Italian names, not new facts.
