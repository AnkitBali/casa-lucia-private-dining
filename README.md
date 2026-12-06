# Casa Lucia: private dining landing page

Landing page for the fictional Casa Lucia Ristorante (Neutral Bay, Sydney), built for the Hupik Web Developer Practical Test.
Page: `/private-dining` (the home page `/` redirects there).

- **Live URL:** https://casa-lucia-private-dining.vercel.app/private-dining
- **Repo:** https://github.com/AnkitBali/casa-lucia-private-dining
- **Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `next/font`, `next/image`, Sanity (headless CMS)

```bash
npm install
npm run dev     # http://localhost:3000/private-dining
npm run build && npm start
```

## Where to edit copy

The page copy lives in two places, in this order:

1. **The Casa Lucia dashboard at [`/admin`](https://casa-lucia-private-dining.vercel.app/admin)**: a custom, branded editor with a username and password. Nobody sees Sanity: the dashboard reads and writes Sanity on the server. It has one page per part of the site (top of page, story and kitchen, spaces, set menus, pricing and booking, FAQs, "Good to know", Google and sharing), with photo uploads, character counters, add/remove/reorder for lists, and validation. Saved changes appear on the live page within a few seconds.
2. **[`lib/content.ts`](lib/content.ts)** is the fallback and the seed. If Sanity isn't configured, is unreachable, or a field is empty, the page uses this file, so the site can never break because of the CMS.

Business facts that feed the Restaurant schema (address, phone, email, opening hours) stay in `lib/content.ts` on purpose: they rarely change, and a typo there would break structured data.

The visible page, the FAQPage schema and the Restaurant schema's Offers all come from the same data, so they cannot drift apart.

### How the dashboard works

- **Sign-in:** [`proxy.ts`](proxy.ts) sends anyone without a valid session to [`/admin/login`](app/admin/login/page.tsx). A correct username and password sets a signed, HttpOnly cookie for 8 hours. Every dashboard page and Server Action checks the session again ([`lib/adminSession.ts`](lib/adminSession.ts)), because Server Actions can be called directly. Credentials are env vars, not code, because this repo is public.
- **Editing:** [`lib/adminSections.ts`](lib/adminSections.ts) describes every editable field once. The editor UI ([`components/admin/SectionEditor.tsx`](components/admin/SectionEditor.tsx)) is drawn from it, and the save action ([`lib/sanityAdmin.ts`](lib/sanityAdmin.ts)) only accepts fields listed there, coerces types and checks limits before writing.
- **Photos** are uploaded through the Server Action (4 MB max) to Sanity's asset store and served to visitors through `next/image`.
- **Going live:** after a save, the action calls `updateTag`, so the static page rebuilds with the new copy on its next visit.
- **Security:** the Sanity write token stays on the server. The browser never talks to Sanity and never sees a token.

### Enquiries

Every enquiry sent from the form is saved and listed in the dashboard under **Enquiries** ([`app/admin/(dash)/enquiries`](app/admin/(dash)/enquiries/page.tsx)), newest first, with a "new" count in the sidebar and on the overview. Each enquiry has its full details, "Reply by email" and "Call" buttons, a status (New, Contacted, Booked, Closed) and private team notes.

Enquiries contain names, emails and phone numbers, so they are stored in a **separate private Sanity dataset** (`enquiries`), not the public one that holds the page copy. Without the server's token, a query on that dataset returns nothing (checked). If saving an enquiry ever fails, the visitor sees an error with the phone number instead of a false "sent".

### How Sanity keeps the page fast

The page is still **static**. [`lib/getContent.ts`](lib/getContent.ts) fetches from Sanity on the server at build time, with a cache tag. Saving in the dashboard expires that tag, and so does a Sanity webhook ([`/api/revalidate`](app/api/revalidate/route.ts), signature-checked) for edits made any other way. Visitors never wait on Sanity, and no Sanity JavaScript ships to `/private-dining`.

### Setting up your own copy

The live site is already connected (Sanity project `5qw6wh9e`). For your own copy:

```bash
npx sanity login
npx sanity projects create "Casa Lucia" --dataset production --dataset-visibility public
npx sanity dataset create enquiries --visibility private
npm run sanity:seed   # copies lib/content.ts and the photos into Sanity
```

Create an API token with the **Editor** role in sanity.io/manage → API → Tokens, then set these in `.env.local` and in Vercel:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | the project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `SANITY_WRITE_TOKEN` | the Editor token (server-only) |
| `SANITY_REVALIDATE_SECRET` | any long random string (also used in the webhook) |
| `ADMIN_USERNAME` | dashboard username |
| `ADMIN_PASSWORD` | dashboard password (use a strong one) |
| `ADMIN_SESSION_SECRET` | long random string that signs the session cookie |

Changing the password or the session secret signs everyone out. Optionally add a webhook in sanity.io/manage → API → Webhooks: URL `https://<your-domain>/api/revalidate`, dataset `production`, filter `_type == "privateDiningPage"`, projection `{_type}`, and the same secret.

Other optional env vars: `NEXT_PUBLIC_SITE_URL` (canonical origin; defaults to the Vercel production URL) and `NEXT_PUBLIC_GTM_ID` (defaults to `GTM-XXXXXXX`).

## What is built

| Requirement | Where |
|---|---|
| Content in server HTML | Static prerender; page is a Server Component, only the form is a client component |
| Metadata, canonical, Open Graph | `app/private-dining/page.tsx` (Metadata API) + `opengraph-image.jpg` (1200×630, 38 KB). The dashboard has its own share image, `app/admin/opengraph-image.jpg` (37.5 KB) |
| JSON-LD (Restaurant, FAQPage) | `lib/jsonld.ts`; Offer entries for the three set menus (real per-guest AUD prices) |
| sitemap.xml, robots.txt | `app/sitemap.ts`, `app/robots.ts` |
| Enquiry form | `components/EnquiryForm.tsx`, Server Action in `app/private-dining/actions.ts`, shared rules in `lib/validation.ts` |
| Lead tracking | `generate_lead` pushed to `window.dataLayer` with `space` and `guests` on success; GTM loads with `lazyOnload` |
| Mobile first | Checked at 375px, no horizontal scroll; sticky "Enquire" bar on phones |
| Content editing (bonus) | Custom dashboard at `/admin` backed by Sanity, with `lib/content.ts` as fallback and seed |
| Enquiry inbox | Enquiries saved to a private Sanity dataset and managed under Enquiries in the dashboard |
| Favicon | `app/favicon.ico` (16/32/48px), `app/icon.png`, `app/apple-icon.png`: a CL monogram in the brand serif |
| Offer schema (bonus) | The three set menus as `Offer`s with per-guest AUD prices. No `Event`: the brief has no dated events |
| Light and dark theme | `components/ThemeProvider.tsx` (React Context) and `components/ThemeToggle.tsx` |
| Sticky header | `components/StickyHeader.tsx`: transparent over the hero, a solid bar once you scroll |

Form rules beyond the brief: guests cannot exceed the chosen space's standing capacity, and whole-restaurant hire only accepts Sundays and Mondays. A hidden honeypot field catches simple bots. Enquiries are saved to a private dataset and appear in the dashboard.

## Design (Part 2)

Designed with Claude, iterating directly in the browser at 375px and 1440px. Every screenshot below is from the live site.

The top of the page is a full-bleed photo of one long, candlelit table with the headline "Private dining in North Sydney", because that is the exact search we want to win and the photo answers "what will my night look like?" in one glance. The enquiry button sits in the first screen next to three facts people check before they enquire: capacity (24–90 guests), starting price (A$85 per guest) and reply time (1 business day). Below that, the page follows the order people decide in: which room fits my group, what will we eat and what will it cost, what about kids, dietary needs and parking. Every room has its own "Enquire" link, the sticky header (desktop) and bottom bar (phones) keep the form one tap away, and the form panel lists the three booking steps so nobody has to guess what happens after they press send.

Brand: terracotta, olive, cream and charcoal only. Fraunces (serif, with italics for warmth) for headings and Inter for body text, both through `next/font`. For text and buttons I use a darker terracotta (`#8F3F1D`) because the brand terracotta on cream is just under the 4.5:1 WCAG AA contrast ratio. The brand terracotta stays on rules, numerals and ornaments. Below the kitchen band, the page uses an arch motif for photos (a nod to trattoria doorways), a printed-menu card with dotted price leaders, icon tiles for the practical questions, and an oversized wordmark to sign off the footer.

### Share images and favicon

Both share images are 1200×630 JPEGs under 40 KB.

| Private dining page (and `/`) | Dashboard (`/admin`) |
|---|---|
| <img src="app/private-dining/opengraph-image.jpg" width="420" alt="Share image for the private dining page"><br>[`opengraph-image.jpg`](app/private-dining/opengraph-image.jpg), 38 KB | <img src="app/admin/opengraph-image.jpg" width="420" alt="Share image for the dashboard"><br>[`opengraph-image.jpg`](app/admin/opengraph-image.jpg), 37.5 KB |

**Favicon:** <img src="app/icon.png" width="48" alt="Casa Lucia CL monogram favicon"> A "CL" monogram in the brand serif on terracotta: [`favicon.ico`](app/favicon.ico) (16, 32 and 48px), [`icon.png`](app/icon.png) and [`apple-icon.png`](app/apple-icon.png) for phone home screens.

### The page, section by section (light theme)

| Section | Desktop (1440px) | Mobile (390px) |
|---|---|---|
| **Hero (first screen)** | <img src="design/page/desktop-light-01-hero.jpg" width="520" alt="Hero (first screen), desktop, light"> | <img src="design/page/mobile-light-01-hero.jpg" width="200" alt="Hero (first screen), mobile, light"> |
| **Welcome** | <img src="design/page/desktop-light-02-intro.jpg" width="520" alt="Welcome, desktop, light"> | <img src="design/page/mobile-light-02-intro.jpg" width="200" alt="Welcome, mobile, light"> |
| **Spaces** | <img src="design/page/desktop-light-03-spaces.jpg" width="520" alt="Spaces, desktop, light"> | <img src="design/page/mobile-light-03-spaces.jpg" width="200" alt="Spaces, mobile, light"> |
| **Kitchen band** | <img src="design/page/desktop-light-04-kitchen.jpg" width="520" alt="Kitchen band, desktop, light"> | <img src="design/page/mobile-light-04-kitchen.jpg" width="200" alt="Kitchen band, mobile, light"> |
| **Set menus** | <img src="design/page/desktop-light-05-menus.jpg" width="520" alt="Set menus, desktop, light"> | <img src="design/page/mobile-light-05-menus.jpg" width="200" alt="Set menus, mobile, light"> |
| **Good to know** | <img src="design/page/desktop-light-06-good-to-know.jpg" width="520" alt="Good to know, desktop, light"> | <img src="design/page/mobile-light-06-good-to-know.jpg" width="200" alt="Good to know, mobile, light"> |
| **FAQ** | <img src="design/page/desktop-light-07-faq.jpg" width="520" alt="FAQ, desktop, light"> | <img src="design/page/mobile-light-07-faq.jpg" width="200" alt="FAQ, mobile, light"> |
| **Enquiry form** | <img src="design/page/desktop-light-08-enquiry.jpg" width="520" alt="Enquiry form, desktop, light"> | <img src="design/page/mobile-light-08-enquiry.jpg" width="200" alt="Enquiry form, mobile, light"> |
| **Footer** | <img src="design/page/desktop-light-09-footer.jpg" width="520" alt="Footer, desktop, light"> | <img src="design/page/mobile-light-09-footer.jpg" width="200" alt="Footer, mobile, light"> |

### States

| | Desktop | Mobile |
|---|---|---|
| **Sticky header after scrolling** | <img src="design/page/desktop-light-00-scrolled.jpg" width="520" alt="Sticky header on scroll, desktop"> | <img src="design/page/mobile-light-00-scrolled.jpg" width="200" alt="Sticky header on scroll, mobile"> |
| **Form validation** | <img src="design/page/desktop-light-10-form-errors.jpg" width="420" alt="Form validation errors, desktop"> | <img src="design/page/mobile-light-10-form-errors.jpg" width="200" alt="Form validation errors, mobile"> |

### The page, section by section (dark theme)

<details>
<summary>Show all dark-theme sections</summary>

| Section | Desktop (1440px) | Mobile (390px) |
|---|---|---|
| **Hero (first screen)** | <img src="design/page/desktop-dark-01-hero.jpg" width="520" alt="Hero (first screen), desktop, dark"> | <img src="design/page/mobile-dark-01-hero.jpg" width="200" alt="Hero (first screen), mobile, dark"> |
| **Welcome** | <img src="design/page/desktop-dark-02-intro.jpg" width="520" alt="Welcome, desktop, dark"> | <img src="design/page/mobile-dark-02-intro.jpg" width="200" alt="Welcome, mobile, dark"> |
| **Spaces** | <img src="design/page/desktop-dark-03-spaces.jpg" width="520" alt="Spaces, desktop, dark"> | <img src="design/page/mobile-dark-03-spaces.jpg" width="200" alt="Spaces, mobile, dark"> |
| **Kitchen band** | <img src="design/page/desktop-dark-04-kitchen.jpg" width="520" alt="Kitchen band, desktop, dark"> | <img src="design/page/mobile-dark-04-kitchen.jpg" width="200" alt="Kitchen band, mobile, dark"> |
| **Set menus** | <img src="design/page/desktop-dark-05-menus.jpg" width="520" alt="Set menus, desktop, dark"> | <img src="design/page/mobile-dark-05-menus.jpg" width="200" alt="Set menus, mobile, dark"> |
| **Good to know** | <img src="design/page/desktop-dark-06-good-to-know.jpg" width="520" alt="Good to know, desktop, dark"> | <img src="design/page/mobile-dark-06-good-to-know.jpg" width="200" alt="Good to know, mobile, dark"> |
| **FAQ** | <img src="design/page/desktop-dark-07-faq.jpg" width="520" alt="FAQ, desktop, dark"> | <img src="design/page/mobile-dark-07-faq.jpg" width="200" alt="FAQ, mobile, dark"> |
| **Enquiry form** | <img src="design/page/desktop-dark-08-enquiry.jpg" width="520" alt="Enquiry form, desktop, dark"> | <img src="design/page/mobile-dark-08-enquiry.jpg" width="200" alt="Enquiry form, mobile, dark"> |
| **Footer** | <img src="design/page/desktop-dark-09-footer.jpg" width="520" alt="Footer, desktop, dark"> | <img src="design/page/mobile-dark-09-footer.jpg" width="200" alt="Footer, mobile, dark"> |
| **Sticky header after scrolling** | <img src="design/page/desktop-dark-00-scrolled.jpg" width="520" alt="Sticky header on scroll, desktop, dark"> | <img src="design/page/mobile-dark-00-scrolled.jpg" width="200" alt="Sticky header on scroll, mobile, dark"> |

</details>

### Dashboard

The custom dashboard at `/admin` uses the same palette and type as the page. The four enquiries marked "(sample)" were added for these screenshots and then deleted.

| Screen | Desktop | Mobile |
|---|---|---|
| **Sign in** | <img src="design/dashboard/desktop-light-01-login.jpg" width="520" alt="Dashboard Sign in, desktop"> | <img src="design/dashboard/mobile-light-01-login.jpg" width="200" alt="Dashboard Sign in, mobile"> |
| **Overview** | <img src="design/dashboard/desktop-light-02-overview.jpg" width="520" alt="Dashboard Overview, desktop"> | <img src="design/dashboard/mobile-light-02-overview.jpg" width="200" alt="Dashboard Overview, mobile"> |
| **Enquiries inbox** | <img src="design/dashboard/desktop-light-03-enquiries.jpg" width="520" alt="Dashboard Enquiries inbox, desktop"> | <img src="design/dashboard/mobile-light-03-enquiries.jpg" width="200" alt="Dashboard Enquiries inbox, mobile"> |
| **One enquiry** | <img src="design/dashboard/desktop-light-04-enquiry.jpg" width="520" alt="Dashboard One enquiry, desktop"> | <img src="design/dashboard/mobile-light-04-enquiry.jpg" width="200" alt="Dashboard One enquiry, mobile"> |
| **Editing: top of page** | <img src="design/dashboard/desktop-light-05-top-of-page.jpg" width="520" alt="Dashboard Editing: top of page, desktop"> | <img src="design/dashboard/mobile-light-05-top-of-page.jpg" width="200" alt="Dashboard Editing: top of page, mobile"> |
| **Editing: spaces** | <img src="design/dashboard/desktop-light-06-spaces.jpg" width="520" alt="Dashboard Editing: spaces, desktop"> | <img src="design/dashboard/mobile-light-06-spaces.jpg" width="200" alt="Dashboard Editing: spaces, mobile"> |
| **Editing: set menus** | <img src="design/dashboard/desktop-light-07-set-menus.jpg" width="520" alt="Dashboard Editing: set menus, desktop"> | <img src="design/dashboard/mobile-light-07-set-menus.jpg" width="200" alt="Dashboard Editing: set menus, mobile"> |
| **Editing: FAQs** | <img src="design/dashboard/desktop-light-08-faqs.jpg" width="520" alt="Dashboard Editing: FAQs, desktop"> | <img src="design/dashboard/mobile-light-08-faqs.jpg" width="200" alt="Dashboard Editing: FAQs, mobile"> |
| **Editing: Google & sharing** | <img src="design/dashboard/desktop-light-09-google.jpg" width="520" alt="Dashboard Editing: Google & sharing, desktop"> | <img src="design/dashboard/mobile-light-09-google.jpg" width="200" alt="Dashboard Editing: Google & sharing, mobile"> |
| **Validation** | <img src="design/dashboard/desktop-light-10-validation.jpg" width="520" alt="Dashboard validation error, desktop"> | |

<details>
<summary>Show the dashboard in dark theme</summary>

| Screen | Desktop, dark |
|---|---|
| **Sign in** | <img src="design/dashboard/desktop-dark-01-login.jpg" width="600" alt="Dashboard Sign in, dark"> |
| **Overview** | <img src="design/dashboard/desktop-dark-02-overview.jpg" width="600" alt="Dashboard Overview, dark"> |
| **Enquiries inbox** | <img src="design/dashboard/desktop-dark-03-enquiries.jpg" width="600" alt="Dashboard Enquiries inbox, dark"> |
| **One enquiry** | <img src="design/dashboard/desktop-dark-04-enquiry.jpg" width="600" alt="Dashboard One enquiry, dark"> |
| **Editing: top of page** | <img src="design/dashboard/desktop-dark-05-top-of-page.jpg" width="600" alt="Dashboard Editing: top of page, dark"> |

</details>

### Light and dark theme

- **Follows the device by default.** A tiny inline script in `<head>` runs while the HTML is parsed and sets `data-theme` before first paint, from the visitor's saved choice or else their device setting. There is no flash of the wrong theme.
- **Manual toggle.** The sun/moon button in the header flips the theme, and the choice is saved in `localStorage`. Flipping back to the device's own theme clears the override, so the page goes back to following the device, including live changes such as a phone switching to dark at sunset.
- **No forced dark.** The page declares `color-scheme: light dark`, so browsers such as Chrome on Android know we ship our own dark theme and don't apply their automatic dark filter over the brand colours.
- **Built on React Context.** `ThemeProvider` exposes `theme`, `preference` and `toggle` through Context, and reads the saved choice and the device setting with `useSyncExternalStore`, which also keeps several open tabs in sync.
- **Colours.** The brand colours never change. Semantic tokens (`surface`, `ink`, `accent`) switch per theme, and dark mode uses lighter terracotta and olive for small text so it keeps AA contrast. The hero, kitchen band, menu card and footer look the same in both themes, because they are photo-based or already dark.

## Write-up

### 1. Static or server rendering?
Static. The content never changes per visitor, so the page is prerendered at build time and served from the CDN: fastest possible TTFB, nothing to wait on, and every crawler gets full HTML. Only the form hydrates. The form's date `min` is set after mount so the build date is not baked into static HTML. Adding Sanity didn't change this: content is fetched at build time and refreshed by webhook (see above), not on every request.

### 2. PageSpeed scores
Mobile, on the live Vercel URL ([full report](https://pagespeed.web.dev/analysis/https-casa-lucia-private-dining-vercel-app-private-dining/ilur4ak1nybi0btnssr3u6?form_factor=mobile)):

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| **95** | **100** | **100** | **100** |

FCP 1.0 s · LCP 2.5 s · TBT 90 ms · CLS 0 · Speed Index 3.9 s (Lighthouse 13.6, emulated Moto G Power on slow 4G). Lab scores move a few points between runs; the first version, before the redesign and dark theme, scored 98.

![PageSpeed Insights mobile scores](design/pagespeed-mobile.jpg)

The two changes that helped speed most:
1. **Static prerender with a Server Component page.** The HTML is built once and served from Vercel's CDN, and only the form ships JavaScript. Nothing waits on a server or a client fetch before the content paints.
2. **Keeping the critical path clean.** The hero photo goes through `next/image` with `priority` and `fetchPriority="high"`, so it is preloaded in AVIF/WebP at the right width. Fonts are self-hosted by `next/font` (no request to Google Fonts), and GTM loads with `lazyOnload` after the page is idle, so it never competes with LCP.

Adding the redesign and the theme briefly dropped Performance to 82, then 87. Two fixes brought it back. First, the Fraunces font: requesting the extra `opsz`/`SOFT` axes more than doubled the file, and the italic was preloaded too; now only the upright face is preloaded and the italic loads on demand. Second, the theme script: Next's `beforeInteractive` strategy in the App Router only queues the script until the runtime boots, which left about 2 s of "element render delay" before the hero painted. Making it a plain inline `<script>` fixed that.

### 3. How crawlers can read it
- **Raw HTML:** fetched the live page with `curl` (no JavaScript) and checked that the headings, spaces, set menus, all 8 FAQs, the address and the phone number are in the response.
- **Schema:** ran the live URL through the [Schema Markup Validator](https://validator.schema.org/#url=https%3A%2F%2Fcasa-lucia-private-dining.vercel.app%2Fprivate-dining): Restaurant and FAQPage both have **0 errors and 0 warnings**. I also checked that the 8 FAQ schema entries match the 8 visible questions, because both are generated from `lib/content.ts`.
- **Crawl files:** `/robots.txt` allows everything and points to `/sitemap.xml`, which lists the canonical `/private-dining` URL. The canonical and Open Graph URLs use the production domain.
- **AI assistants:** these mostly read raw HTML and don't run JavaScript, so the curl check is the one that matters for them. The answers they need (rooms, capacities, prices, minimum spend, address, hours) are plain text in the HTML and in the schema.

![Schema Markup Validator: 0 errors, 0 warnings](design/schema-validator.jpg)

### 4. AI tools
Claude Code wrote the first pass of the scaffold, content file, schema and form. One correction: it first exported an `initialState` constant from the `"use server"` actions file, which broke at prerender because server-action files may only export async functions; I moved the constant into the client component. It also used `new Date()` during prerender for the date input `min`, which the build flagged; I moved that into an effect. In the redesign it labelled Classico as a "Dinner" menu, which the brief never says; I replaced it with a plain gloss of the name. It also left the form labels inheriting cream text on a white card, so they were invisible, which I caught in the browser. For the theme, it first exported the pre-paint script string from a `"use client"` module and imported it into the server layout; in a Server Component that import is a client reference, not the string, so I moved it to a plain module (`lib/theme.ts`). It then put that script in `next/script` with `beforeInteractive`, assuming it runs before paint. PageSpeed showed a 2 s render delay, and the built HTML showed the script queued in `self.__next_s`, so I replaced it with a plain inline `<script>` in `<head>`.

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
| Set menus (arch) | [A pile of rolled up noodles on top of a table](https://unsplash.com/photos/a-pile-of-rolled-up-noodles-on-top-of-a-table-igVKYLuR8gs) | Kate Mishchankova |
| Enquiry (arch) | [Selective focus photography of wine glass and shot glass on table](https://unsplash.com/photos/selective-focus-photography-of-wine-glass-and-shot-glass-on-table-eNjFALLamYo) | Arthur Chauvineau |

## Notes and assumptions

- "Neutral Bay" is the address; copy says North Sydney because that is what people search, and the brief's own target phrase.
- No facts were added beyond the brief. The Event schema is deliberately omitted: there are no dated events to describe accurately.
- Set-menu labels (Lunch, Classic, Tasting) are English glosses of the Italian names, not new facts.
- The "Good to know" tiles restate FAQ facts (kids, parking, access, cakeage) in short form; they add nothing new.
- `/admin` and `/api/` are disallowed in `robots.txt`, dashboard pages are `noindex`, and neither is in the sitemap. The old `/studio` URL redirects to `/admin`.
