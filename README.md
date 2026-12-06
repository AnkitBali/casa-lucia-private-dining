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

## Write-up

### 1. Static or server rendering?
Static. The content never changes per visitor, so the page is prerendered at build time and served from the CDN: fastest possible TTFB, nothing to wait on, and every crawler gets full HTML. Only the form hydrates. The form's date `min` is set after mount so the build date is not baked into static HTML.

### 2. PageSpeed scores
_Run PageSpeed Insights (mobile) on the Vercel URL and paste the screenshot and numbers here: Performance __ / Accessibility __._
Changes expected to matter most: (1) static prerender with a Server Component page and a tiny client bundle; (2) `next/font` self-hosting with `display: swap` and loading GTM with `lazyOnload` so it stays off the critical path.

### 3. How crawlers can read it
Checked View Source / `curl` on the production build: headings, spaces, menus, FAQs, address and phone are all in the raw HTML, plus both JSON-LD blocks (parsed with a script to confirm valid JSON and 8 FAQ entries matching the 8 visible `<details>` items). _Add: Schema Markup Validator result and Rich Results Test on the live URL._

### 4. AI tools
Claude Code wrote the first pass of the scaffold, content file, schema and form. One correction: it first exported an `initialState` constant from the `"use server"` actions file, which broke at prerender because server-action files may only export async functions; I moved the constant into the client component. It also used `new Date()` during prerender for the date input `min`, which the build flagged; I moved that into an effect.

### 5. If Casa Lucia already had a slow WordPress site
1. **Hosting, caching and TTFB:** page caching, PHP version, a CDN in front, database/object cache.
2. **Plugins and theme weight:** audit and remove unused plugins, page-builder bloat, render-blocking CSS/JS, and third-party tags.
3. **Images and fonts:** compress, serve WebP/AVIF at the right sizes, lazy-load below the fold, preload the hero image, self-host fonts.

## Photo credits

All photos are from [Unsplash](https://unsplash.com) (free to use under the Unsplash licence), resized to 1200×900 JPEG.

| Used for | Photo | Photographer |
|---|---|---|
| La Cantina | [A group of people sitting around a table with plates of food](https://unsplash.com/photos/a-group-of-people-sitting-around-a-table-with-plates-of-food-_EN2OnJb9Ao) | Racha Debbech |
| Terrazza | [Outdoor cafe with string lights at dusk](https://unsplash.com/photos/outdoor-cafe-with-string-lights-at-dusk-nFRRqDEkzMs) | Nikita Kulikov |
| Whole restaurant | [Long dining table set with yellow chairs in a restaurant](https://unsplash.com/photos/long-dining-table-set-with-yellow-chairs-in-a-restaurant-GKFIuuMC_WM) | Jose Marroquin |

These are stand-ins: they are not photos of Casa Lucia and the real venue would supply its own.

## Notes and assumptions

- "Neutral Bay" is the address; copy says North Sydney because that is what people search, and the brief's own target phrase.
- No facts were added beyond the brief. The Event schema is deliberately omitted: there are no dated events to describe accurately.
- Design (Part 2) was done directly in code.
