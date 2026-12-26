# HOROLOG — Premium Multi-Brand Watch Retail Showcase

HOROLOG is a complete frontend showcase for a premium multi-brand watch retailer in India. It pairs an editorial, ivory-and-gold visual system with a scroll-driven canvas film of a watch coming apart, a searchable sample catalogue, brand and collection pages, and a demonstration enquiry form.

> **Concept notice.** HOROLOG is a concept retail identity and frontend demonstration. It is not affiliated with, authorised by or endorsed by any watch brand shown. Brand and model names identify design directions only. Products, prices, specifications, contact details and boutique information are illustrative sample placeholders. See [Content honesty and placeholders](#content-honesty-and-placeholders).

---

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (base import and utility use), with the design system written as small custom CSS files in `src/styles/`
- **GSAP + ScrollTrigger** for the pinned, scrubbed canvas films
- **HTML Canvas** for drawing pre-rendered WebP image sequences
- **lucide-react** for icons
- **next/image** + **sharp** for responsive image delivery and build-time asset preparation
- Fonts via `next/font/google`: **Cormorant Garamond** (display) and **Manrope** (UI/body)
- No Three.js, React Three Fiber, backend, database or checkout layer

**Live demo:** [horolog-six.vercel.app](https://horolog-six.vercel.app)  
**Source:** [github.com/shubrat42/horolog](https://github.com/shubrat42/horolog)

The Vercel project is connected to the GitHub repo, so pushes to `main` deploy automatically. No environment variables are required for a build.

---

## Quick start

Requires Node.js 20 or newer (built and checked on Node 24).

```bash
npm install
npm run dev            # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start          # serves the production build on :3000
npm run typecheck      # tsc --noEmit
```

If npm's default cache is not writable on your machine, add a cache flag:

```bash
npm install --cache /tmp/horolog-npm-cache
```

---

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage — eight sections plus footer |
| `/collections` | Directory of the four curated collections |
| `/collections/[slug]` | Collection story and its sample pieces |
| `/brands` | Interactive index of eight watch houses |
| `/brands/[slug]` | Brand story, signature notes and related sample pieces |
| `/watches` | Full sample catalogue with local search, filters and sort |
| `/watches/[slug]` | Product detail, 3-image gallery, sample specifications, related pieces |
| `/about` | Story, principles and a transparent "what is real" section |
| `/contact` | Boutique details and the demonstration enquiry form |
| `/robots.txt`, `/sitemap.xml`, `/icon.svg` | Generated metadata routes and favicon |
| `not-found` | Custom 404 page (returns HTTP 404) |

Collections: `the-classics`, `modern-icons`, `automatic-masterpieces`, `everyday-elegance`.
Brands: `rolex`, `tissot`, `titan`, `seiko`, `rado`, `omega`, `longines`, `casio`.
Sample watches: 12 entries, `HOR-001` to `HOR-012`.

### Homepage sections

1. **Hero** — "TIMELESS BY DESIGN.", pinned canvas film
2. **Introduction** — "A LEGACY IN EVERY DETAIL."
3. **Anatomy scroll film** — "THE ANATOMY OF TIME."
4. **Brands** — "THE NAMES THAT DEFINE TIME." (8 houses)
5. **Collections** — "CURATED FOR EVERY MOMENT." (4 collections)
6. **Craftsmanship** — "BEHIND EVERY SECOND." (4-image mosaic)
7. **Featured watches** — "A STUDY IN TIMELESS DESIGN." (8 pieces)
8. **Closing** — "TIME, WELL SPENT." + footer

---

## Motion and interaction

### Hero film

- 48 desktop frames (`public/animations/hero/desktop/frame-001.webp` … `frame-048.webp`) and 40 mobile frames (`…/hero/mobile/`), drawn onto a single canvas.
- `HeroAnimation` pins the stage with GSAP ScrollTrigger, scrubs `progress` from scroll and passes it to `ImageSequence`. Scrolling back reverses the film.
- The camera push is pre-rendered from an AI concept still; the film has no fake timeline controls. The "00 / 60" index is a decorative aria-hidden progress marker.
- Frames load progressively (8 first, then the rest in order); while loading, the nearest loaded frame or poster is shown.
- A poster is used before hydration, and for reduced-motion users (no pin, no canvas).

### Anatomy film

- 96 desktop frames (`public/animations/anatomy/desktop/`) and 72 mobile frames (`public/animations/anatomy/mobile/`).
- The section loads its sequence only when it approaches the viewport (IntersectionObserver), pins for 3.2× viewport height on desktop and 2.6× on mobile, and scrubs through assembled → crystal/bezel lift → dial → movement → full separation → return.
- Component callouts (crystal, dial, movement, crown, case, bracelet) fade in and out from progress windows defined in `AnatomyAnimation.tsx`.
- `prefers-reduced-motion: reduce` swaps to a static exploded poster with a readable legend; no GSAP pin or canvas is created.

### Other interaction

- **Navigation** — transparent over the hero, solid ivory after the hero sentinel; mobile menu and search are modal dialogs with focus trapping, Escape-to-close, focus return and body scroll locking.
- **Search overlay** — searches all 12 sample pieces and collections locally, shows quick suggestions when empty and links to results.
- **ScrollReveal** — light one-time reveals on selected blocks. Wipe variants clip their children (not the observed element) so IntersectionObserver can detect them. Reduced-motion CSS disables all reveals.
- **Catalogue** — local search, multi-select brand/category/movement/strap filters, price bands, sort (featured, price ascending/descending, newest), removable chips, empty state, and a collapsible filter panel on smaller screens.
- **Product gallery** — three image views per piece; thumbnail clicks, previous/next buttons, ArrowLeft/ArrowRight keys and hover zoom.
- **Enquiry form** — local validation with an error summary and focus management; a valid submit shows an in-page "prepared — not sent" confirmation summary. Nothing is transmitted or stored.

---

## Content honesty and placeholders

This is a frontend showcase, not a live store. The sample data was written so that nothing pretends to be official or current:

- Every product title ends in **"— Concept Study"**. Prices are shown with a **"Sample price"** label. Specs carry **"sample data"** notes. Sample catalogue codes (`HOR-001`…) are internal and not manufacturer reference numbers.
- Product visuals are described in `imageNote` and alt text as illustrative concept visuals, not official manufacturer photographs.
- Brand pages include a note that brand names identify watchmakers in the concept portfolio only.
- The footer, homepage notes and About page explain that HOROLOG is not affiliated with or authorised by any brand, and that no manufacturer logos are used.
- Contact details, boutique address, business hours and social links are obvious bracketed placeholders in `src/config/store.ts`.
- The About page has a "What is real — and what is placeholder" section so a client can see exactly what must be replaced.

No testimonials, awards, years of history, partnerships, authorisations or real addresses have been invented.

---

## Customisation guide (white-label)

### 1. Store identity, contact details and copy

Edit `src/config/store.ts`. It is the single source for:

- `siteUrl`, `storeName`, `wordmark`, `tagline`, `description`, demo notices
- `logo` monogram text (`H` + `OROLOG` by default)
- `contact`, `businessHours`, `socialLinks` (placeholders)
- `navigation`, `secondaryNavigation`
- `home` section copy (hero, intro, anatomy, brands, collections, craftsmanship, featured, closing)
- `themeSettings` (palette mapped to CSS variables in `src/app/layout.tsx`)
- `brandList`, `featuredCollections`

After renaming the store, also check the logo mark in `src/components/ui/Logo.tsx`, `README.md`, metadata keywords in `src/app/layout.tsx`, and the footer disclaimer. If the catalogue size changes, update the descriptive counts in `src/app/watches/page.tsx`, `src/components/layout/SearchOverlay.tsx`, `src/config/store.ts` (brands copy) and widget labels.

### 2. Theme and typography

- Palette tokens are defined in `src/styles/base.css` (`--ivory`, `--white`, `--ink`, `--ink-soft`, `--gold`, `--gold-muted`, `--stone`, `--muted`, `--border`, plus dark-section tokens). The nine public colours are driven by `storeConfig.themeSettings` through CSS variables on `<html>`.
- CSS is split by concern: `base.css`, `layout.css`, `home.css`, `home-sections.css`, `catalog.css`, `product.css`, `pages.css`, all imported from `src/app/globals.css`.
- Fonts are loaded in `src/app/layout.tsx` with `next/font/google`. Change the imports there and the `--font-display` / `--font-body` variables in `base.css`.

### 3. Catalogue data

| File | What it controls |
| --- | --- |
| `src/data/brands.ts` | 8 brands: name, slug, origin, short/long copy, signature notes, image, related collection |
| `src/data/collections.ts` | 4 collections: name, number, descriptions, mood, image |
| `src/data/watches.ts` | 12 watches: prices, categories, specs, descriptions, images, collection, flags, helpers and price bands |
| `src/types/*.ts` | TypeScript shapes for products, brands and collections |

To add a watch: add an entry to `watches` in `src/data/watches.ts` (unique `slug`, `id`, and `sampleCode`), create its image set in `public/images/watches/`, and ensure its `brandSlug` and `collection` match existing entries. Routes, sitemap, filters, search, featured grids, related pieces and brand/collection pages update automatically.

### 4. Images and the fallback asset pipeline

Public image layout:

```
public/images/
  hero/hero-poster.jpg, hero-poster-mobile.jpg
  anatomy/anatomy-poster.jpg, anatomy-exploded.jpg
  editorial/intro.jpg, boutique.jpg
  collections/the-classics.jpg, modern-icons.jpg,
              automatic-masterpieces.jpg, everyday-elegance.jpg   (900×1200, 3:4)
  craft/movement.jpg, dial.jpg, crown.jpg, bracelet.jpg           (900×1200, 3:4)
  watches/<slug>.jpg, <slug>-detail.jpg, <slug>-close.jpg         (1000×1000, 3 per piece)
```

`_work/build_assets.py` rebuilds all product, collection, craft and editorial images (except the AI boutique and animation posters):

```bash
python3 _work/build_assets.py       # requires Pillow; Python 3.9+ tested
```

It reads source photos from `_work/stock-hi/` and AI concept renders from `_work/raw/`, crops each product to a square and builds detail/close variants, applies brand-consistent tonal grading, and writes the three sizes above. It also removes third-party dial lettering visible in fallback stock photos in memory before cropping (simple harmonic inpainting over letter-only masks). `_work/preview/` holds inspection contact sheets from the last run.

To use real product photography:

1. Replace the files in `public/images/watches/`, `collections/`, `craft/` and `editorial/` (keep paths, or update data files).
2. Prefer consistent square crops for products (1000×1000 JPEG/WebP, quality ~85). Gallery images can be 2–4 MB total per product; `next/image` handles resizing/format negotiation.
3. Update `imageNote`, alt text and `imageAlt` values so they match the new images.
4. Remove or replace the `imageNote` "illustrative concept" wording only once the imagery is genuinely owned/authorised.

If you keep using the AI renders, `_work/build_sequences.py` (below) regenerates the posters and films from `_work/raw/hero-base.jpg` and `_work/raw/anatomy-01-assembled.jpg`, `anatomy-02-case.jpg`, `anatomy-03-exploded.jpg`.

### 5. Rebuilding the animation sequences

The films are pre-rendered image sequences. Frame files are 0-indexed in code and 1-indexed in filenames: `frame-001.webp` … `frame-048.webp`.

| Sequence | Desktop | Mobile | Frame size | Location |
| --- | --- | --- | --- | --- |
| Hero | 48 frames (~1.2 MB) | 40 frames (~0.9 MB) | 1440×900 desktop / 720×1080 mobile | `public/animations/hero/{desktop,mobile}/` |
| Anatomy | 96 frames (~3.2 MB) | 72 frames (~1.2 MB) | 1024×1024 desktop / 720×720 mobile | `public/animations/anatomy/{desktop,mobile}/` |

To regenerate from the source stills in `_work/raw/`:

```bash
python3 _work/build_sequences.py    # requires Pillow; regenerates posters + WebP frames
```

If you replace the source stills with your own renders, keep the same filenames and re-run the script, or export your own frames with the same naming and counts and update `getSequenceFrames()` in `src/lib/image-sequence.ts` and the constants in `HeroAnimation.tsx` / `AnatomyAnimation.tsx` if counts change. Also update the descriptive `ariaLabel` strings and poster files if the subject changes. The hero and anatomy `preloadCount` (8) is set in the components.

Once frames or posters change, run `npm run build` again so Next.js and the production server pick up new files.

### 6. Contact form

`src/components/contact/EnquiryForm.tsx` is intentionally frontend-only:

- Client-side validation: name (≥ 2 chars), email format, optional phone (basic pattern), subject, optional piece, message (≥ 10 chars), consent checkbox.
- On submit it moves focus to the error summary (if invalid) or to a confirmation heading. The confirmation says clearly: **"Your enquiry is prepared — but not sent."**
- No network request is made. Do not describe the form as live until a backend, email service or CRM endpoint is wired.

To go live, add a server action or API route (e.g. `src/app/api/enquiry/route.ts`), send the payload to your CRM or email provider, handle failure states and spam protection, then update the confirmation copy, the consent label and the page/heading descriptions that currently say the form is a demonstration. Keep the privacy notice accurate for your business.

### 7. SEO and metadata

- `src/app/layout.tsx` sets `metadataBase` from `storeConfig.siteUrl`, title template, description, Open Graph and Twitter defaults. Update `siteUrl`, keywords and OG image when the real domain and brand are ready.
- `src/app/sitemap.ts` builds URLs for all static, brand, collection and product pages from `storeConfig.siteUrl`.
- `src/app/robots.ts` and `src/app/icon.svg` are already generated.
- Per-page metadata lives in each route's `page.tsx` (product/brand/collection pages derive titles and descriptions from sample data).

### 8. Deploying

1. The GitHub repo is `shubrat42/horolog` and the Vercel project is `horolog` (scope `its-easy`), connected to that repo with production branch `main`.
2. Vercel's defaults work: build `npm run build`, output handled by Next.js, no environment variables required.
3. `storeConfig.siteUrl` is set to `https://horolog-six.vercel.app`. If you add a custom domain, update it in `src/config/store.ts` and push.
4. A fresh clone can be linked with `vercel link` and deployed with `vercel deploy --prod`.
5. Before any real launch: replace placeholders, connect the enquiry form backend, replace illustrative imagery/data, and have the brand/legal copy reviewed.

---

## Project structure

```
src/
  app/                    Next.js App Router routes, layout, sitemap, robots, 404
  components/
    animations/           HeroAnimation, AnatomyAnimation, ImageSequence, ScrollReveal
    layout/               Navigation, MobileMenu, SearchOverlay, Footer, PageHero
    products/             CatalogueBrowser, ProductCard/Grid, ProductGallery, BrandIndex, BrandWatches
    sections/             Homepage sections
    contact/              EnquiryForm
    ui/                   Button, Logo, small primitives
  config/store.ts         Central white-label configuration
  data/                   Sample brands, collections, watches and helpers
  hooks/                  useSequenceMode, useDialogFocus
  lib/                    gsap-client (dynamic GSAP/ScrollTrigger load), image-sequence, utils
  styles/                 Design system CSS (split by area)
  types/                  Product, Brand, Collection types
public/
  animations/             Pre-rendered WebP sequences (hero 48+40, anatomy 96+72)
  images/                 Editorial, hero/anatomy posters, collections, craft, watches
_work/                    Dev-only tooling: AI source stills, stock sources, Python scripts, preview sheets
```

GSAP and ScrollTrigger are loaded only in the browser via dynamic `import()` in `src/lib/gsap-client.ts`, after hydration.

---

## Assets, credits and licensing notes

### Generated concept renders

Six AI-generated concept renders were produced for this project and refined locally:

- `_work/raw/hero-base.jpg` — hero source and hero film
- `_work/raw/anatomy-01-assembled.jpg`, `anatomy-02-case.jpg`, `anatomy-03-exploded.jpg` — anatomy film, craft crops, automatic-masterpieces collection image
- `_work/raw/intro.jpg` — editorial intro still life and Omega Constellation product crops
- `_work/raw/boutique.jpg` — editorial boutique interior (About, Contact, Closing background)

All are illustrative concepts generated for this showcase, not photographs of real products or premises. AI generation was rate-limited for much of the build, so only these six renders were produced; the remaining product/collection imagery uses the fallback approach below.

### Unsplash fallback photography

The following photos from [Unsplash](https://unsplash.com) (Unsplash License) are used as fallback source images for illustrative product and collection visuals after cropping, tonal grading and removal of visible third-party dial lettering:

| Output usage | Unsplash photo ID / source |
| --- | --- |
| Rolex Datejust 36 product | `1600003014755-ba31aa59c4b6` |
| Rolex Submariner Date product | `1594534475808-b18fc33b045e` |
| Longines Master Collection product, product crops | `1619134778706-7015533a6150` |
| Tissot Le Locle Chronograph product | `1542496658-e33a6d0d50f6` |
| Tissot PR 100 product | `1434056886845-dac89ffe9b56` |
| Rado Captain Cook product | `1495856458515-0637185db551` |
| Rado True Round product | `1612817159949-195b6eb9e31a` |
| Casio Edifice product | `1614164185128-e4ec99c436d7` |
| Titan Stellar product, Everyday Elegance collection image | `1585123334904-845d60e97b29` |
| The Classics collection image | `1620625515032-6ed0c1790c75` |
| Modern Icons collection image | `1547996160-81dfa63595aa` |

Source pattern: `https://images.unsplash.com/photo-<id>?auto=format&fit=max&w=1600&q=85&fm=jpg` (local 1600px copies are kept in `_work/stock-hi/`).

**Important:** stock fallbacks are stand-ins to keep the showcase complete while generation was unavailable. They are not official manufacturer photography, and a real launch should replace them with owned or authorised product photography and confirm the appropriate usage rights for every asset.

Third-party marks visible in some stock dials were digitally removed for the fallback set, because the imagery is presented as unaffiliated concept visuals. Removing a mark does not make the pictured object the product named in the sample data; see the limitations below.

### Fonts

Cormorant Garamond and Manrope are served through `next/font/google` at build time.

---

## QA performed

Verified locally against the production build (`npm run build`, Next.js 16.5.3) and `tsc --noEmit`:

- All 35 routes generated; static pages include brand, collection and product slugs; `/contact` renders dynamically.
- Headless Chrome checks at **1440×900 desktop**, **820×1180 tablet** and **390×844 mobile**: no horizontal overflow at any tested size, no console or page errors reported.
- Homepage: hero canvas film loads desktop frames and scrubs; anatomy status/frame/labels matched expected progress values at 0.10/0.38/0.62/0.88; reversed and static states observed; reduced-motion run produced no pin-spacers/canvas and showed posters with static anatomy legend.
- Scroll reveals verified on homepage intro, collections, craftsmanship, featured, closing, `/collections` features and `/about` gallery after the wipe-reveal fix.
- Search overlay: opens with focus in the search field, lists live results (tested "tissot" → 2 pieces), Escape closes and returns focus to the Search button.
- Catalogue: brand filter Tissot → 2 pieces; search "pr 100" → 1 piece; empty state for "zzzz"; sort verified for price ascending (Titan Stellar first), price descending (Rolex Datejust first), newest (PR 100, True Round, Stellar first) and featured order.
- Product page: gallery thumbnail clicks and ArrowRight change the active view; specs and related pieces render.
- Enquiry form: empty submit produced 4 field errors, an error summary and focus on the name field; valid submit produced the "prepared — but not sent" confirmation with reviewable summary and focus on its heading.
- Mobile: menu dialog opens with focus on Close, locks scroll, closes on Escape and restores focus; filter panel opens/checks Rolex (2 pieces)/closes; mobile frames used for both films (anatomy frame 044/072 at 60% on mobile).
- `/definitely-not-a-page` returned HTTP 404 and rendered the custom 404 with three recovery links.

**Not checked:** real Safari/Firefox/mobile-device rendering, screen-reader passes, formal WCAG audit, Lighthouse/Core Web Vitals measurements, or visual review of every one of the 12 product pages (the same template and image set are used throughout; the Datejust 36 page and the contact sheet of all product imagery were reviewed).

---

## Known limitations and honest handover

1. **Frontend showcase only.** There is no backend, authentication, checkout, payment, inventory, CMS or order management. "Enquire"/"Arrange a viewing" links lead to the contact section; nothing is reserved or sold.
2. **Demo form.** The enquiry form validates and prepares a summary entirely in the browser. It sends and stores nothing. The on-page labels, consent text and confirmation all say so. A real transport (API/CRM/email) and spam handling must be added before launch, and the disclaimers updated only once that is live.
3. **Illustrative catalogue.** The 12 watches, four collections, eight brands, prices (INR), specifications, badges ("New", "Featured") and availability wording are invented sample data. They are not quotes, stock indications or current retail offers. Product visuals are illustrative and are not official manufacturer photographs; some fallback stock photos show a different design from the model family named in the sample entry. Replace data and imagery together for a real catalogue.
4. **Image generation limit during build.** The image service was rate-limited for much of the build, so the intended all-AI product set could not be produced. Six concept renders were obtained (hero, three anatomy keyframes, intro, boutique). The rest of the product/editorial set uses the licensed stock fallbacks and crops described above, with cleanup of visible third-party lettering and data tuned to reduce mismatches. For launch, replace these with owned or authorised imagery. `python3 _work/build_assets.py` can regenerate the current set if you swap the sources.
5. **Fonts and external assets.** Fonts are fetched at build time by `next/font`; the repo pins no local font files. If the build environment has no network access to Google Fonts, Next will fail or fall back per its font loader configuration.
6. **Public demo deployment only.** The site is deployed on Vercel at `https://horolog-six.vercel.app` under the owner's Vercel scope, connected to the public GitHub repo `shubrat42/horolog`. It has no custom domain, analytics or monitoring. Social and contact placeholders still appear on the live site, and the catalogue remains illustrative sample data; replace them before treating it as a real storefront.
7. **Not a legal/compliance package.** Privacy policy, terms, cookie consent, accessibility statement and brand-use permissions are not included. Have counsel review any real launch that uses third-party brand names.

---

## Handover checklist for a real launch

- [ ] Replace `storeConfig` identity, contact details, hours, social links and real copy; set `siteUrl`.
- [ ] Obtain and add authorised brand/product photography; replace catalogue data, prices, specs and `imageNote`/alt text.
- [ ] Confirm brand-use permissions and add privacy/terms pages appropriate to India (DPDP Act) and your business.
- [ ] Wire the enquiry form to a real backend or CRM; add spam protection and success/failure handling; update demo disclaimers.
- [ ] Run a real-device, accessibility and performance pass; run Lighthouse on the production deployment.
- [ ] Connect a custom domain in Vercel, update `siteUrl` in `src/config/store.ts`, and push.

---

© 2026 HOROLOG concept showcase. Brand names are the property of their respective owners and are used only to identify watchmakers in this unaffiliated design concept.
