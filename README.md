# Casa Lucia: private dining landing page

Landing page for the fictional Casa Lucia Ristorante (Neutral Bay, Sydney), built for the Hupik Web Developer Practical Test.
Page: `/private-dining` (the home page `/` redirects there).

- **Live URL:** _add Vercel URL after deploy_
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

The top of the page is a full-bleed photo of one long, candlelit table with the headline "Private dining in North Sydney", because that is the exact search we want to win and the photo answers "what will my night look like?" in one glance. The enquiry button sits in the first screen next to three facts people check before they enquire: capacity (24–90 guests), starting price (A$85 per guest) and reply time (1 business day). Below that, the page follows the order people decide in: which room fits my group, what will we eat and what will it cost, what about kids, dietary needs and parking. Every room has its own "Enquire" link, and on phones a sticky button keeps the form one tap away. The form closes the page on a terracotta panel that spells out the three booking steps, so nobody has to guess what happens after they press send.

Brand: terracotta, olive, cream and charcoal only. Fraunces (serif, with italics for warmth) for headings and Inter for body text, both through `next/font`. For text and buttons I use a darker terracotta (`#8F3F1D`) because the brand terracotta on cream is just under the 4.5:1 WCAG AA contrast ratio. The brand terracotta stays on rules, numerals and ornaments.

## Write-up

### 1. Static or server rendering?
Static. The content never changes per visitor, so the page is prerendered at build time and served from the CDN: fastest possible TTFB, nothing to wait on, and every crawler gets full HTML. Only the form hydrates. The form's date `min` is set after mount so the build date is not baked into static HTML.

### 2. PageSpeed scores
_Run PageSpeed Insights (mobile) on the Vercel URL and paste the screenshot and numbers here: Performance __ / Accessibility __._
Changes expected to matter most: (1) static prerender with a Server Component page and a tiny client bundle; (2) `next/font` self-hosting with `display: swap` and loading GTM with `lazyOnload` so it stays off the critical path.

### 3. How crawlers can read it
Checked View Source / `curl` on the production build: headings, spaces, menus, FAQs, address and phone are all in the raw HTML, plus both JSON-LD blocks (parsed with a script to confirm valid JSON and 8 FAQ entries matching the 8 visible `<details>` items). _Add: Schema Markup Validator result and Rich Results Test on the live URL._

### 4. AI tools
Claude Code wrote the first pass of the scaffold, content file, schema and form. One correction: it first exported an `initialState` constant from the `"use server"` actions file, which broke at prerender because server-action files may only export async functions; I moved the constant into the client component. It also used `new Date()` during prerender for the date input `min`, which the build flagged; I moved that into an effect. In the redesign it labelled Classico as a \"Dinner\" menu, which the brief never says; I replaced it with a plain gloss of the name. It also left the form labels inheriting cream text on a cream card, which I caught in the browser.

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
