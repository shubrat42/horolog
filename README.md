# HOROLOG — Premium Multi-Brand Watch Retail Showcase

HOROLOG is a frontend storefront for a premium multi-brand watch retailer in India. It pairs an editorial, ivory-and-gold visual system with a **real-time 3D watch rendered in WebGL** — an original concept timepiece whose components separate, orbit and reassemble as the visitor scrolls — alongside real watch photographs, original 3D editorial renders, a searchable catalogue, brand and collection pages, a shopping bag, a checkout page and an enquiry form. The customer-facing pages are written in the voice of a working boutique; the full disclosure lives here and in one small line in the site footer.

> **Demo shop notice.** HOROLOG is a frontend storefront demonstration, presented as the online home of a fictional boutique in Colaba, Mumbai. It is not affiliated with, authorised by or endorsed by any watch brand shown. Brand names, product details, prices and contact details are illustrative and are not offers or verified manufacturer figures. Product photographs show real watches and are credited to their photographers (see [Photography credits](#photography-credits)). The bag and checkout are frontend-only: no payment is taken, no order is sent and no watch is shipped. The only demo wording on the site itself is the small footer line (`storeConfig.demoNotice`). See [Content honesty](#content-honesty).

---

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Three.js 0.188** (WebGL 2) with a **GLB** model — plain Three.js scenes managed by React components, no React Three Fiber
- **GLTFLoader** for the model, **PMREMGenerator** for a generated studio environment
- **GSAP + ScrollTrigger** for the single pinned, scrubbed anatomy timeline
- **Tailwind CSS v4** (base import and utility use), with the design system written as small custom CSS files in `src/styles/`
- **lucide-react** for icons
- **next/image** + **sharp** for responsive image delivery and build-time asset preparation
- Fonts via `next/font/google`: **Cormorant Garamond** (display) and **Manrope** (UI/body)
- Browser storage for the shopping bag (`localStorage`, key `horolog-cart-v1`), synced across tabs; demo orders are kept in `horolog-orders-v1` and the last confirmation snapshot in `sessionStorage` — no cookies, no analytics
- No image-sequence animation, no React Three Fiber, no backend, database, payment provider or real order processing. The bag and demo checkout are frontend-only.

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
npm run model          # regenerate public/models/horolog-watch.glb from the committed script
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
| `/collections/[slug]` | Collection story and its pieces |
| `/brands` | Interactive index of eight watch houses |
| `/brands/[slug]` | Brand story, signature notes and related pieces |
| `/watches` | Full catalogue with local search, filters and sort |
| `/watches/[slug]` | Product detail, 3-photo gallery, purchase panel (quantity, Add to bag, Buy now), assurances, full specification, photo credit, related pieces |
| `/checkout` | Bag review, delivery-details form, order confirmation and empty-bag suggestions (frontend only, no payment) |
| `/about` | Story, principles and the HOROLOG promise |
| `/contact` | Boutique details and the enquiry form |
| `/robots.txt`, `/sitemap.xml`, `/icon.svg` | Generated metadata routes and favicon |
| `not-found` | Custom 404 page (returns HTTP 404) |

Collections: `the-classics`, `modern-icons`, `automatic-masterpieces`, `everyday-elegance`.
Brands: `rolex`, `tissot`, `titan`, `seiko`, `rado`, `omega`, `longines`, `casio`.
Catalogue pieces: 12 entries, `HOR-001` to `HOR-012` (internal codes, not manufacturer reference numbers).

### Homepage sections

1. **Hero** — "TIMELESS BY DESIGN.", face-on real-time 3D watch you can grab and turn with the mouse
2. **Introduction** — "A LEGACY IN EVERY DETAIL."
3. **Anatomy of Time** — "THE ANATOMY OF TIME.", pinned scroll-scrubbed real-time 3D disassembly
4. **Brands** — "THE NAMES THAT DEFINE TIME." (8 houses)
5. **Collections** — "CURATED FOR EVERY MOMENT." (4 collections)
6. **Craftsmanship** — "BEHIND EVERY SECOND." (4-image mosaic)
7. **Featured watches** — "A STUDY IN TIMELESS DESIGN." (8 pieces)
8. **Closing** — "TIME, WELL SPENT." + footer

---

## Real-time 3D watch system

### 1. The model

No suitable free, login-free third-party watch GLB with true component separation was found: candidates either had one combined body with only three separate hands, a gated download, a single mesh without case/dial/crystal/movement split, or were pocket watches. Rather than use a single combined mesh or an unlicensed/branded model, HOROLOG uses an **original presentation model generated for this project**.

- **File:** `public/models/horolog-watch.glb` — 6.38 MB raw (~1.21 MB gzip), 157 nodes, 97 meshes, 91,409 triangles, 14 materials, no external textures.
- **Generator:** `scripts/build-watch-model.mjs` builds every part from Three.js geometry (lathes, extrusions, boxes, cylinders, merged link rows) and exports it with `GLTFExporter` in Node. Run `npm run model` to rebuild it.
- **Hierarchy:** `HorologWatch` → `Case` (band, chamfer, rehaut, four lugs), `Bezel` (body, flutes), `Crystal`, `Dial` (face, 13 markers, hub ring), `HourHand`, `MinuteHand`, `SecondHand`, `Crown` (stem, grip, collar, cap, inlay, monogram), `Movement` (spacer, mainplate, six gears, five bridges, jewels, screws, `Balance` with balance wheel and hairspring, `Rotor` with weight, hub, bearing, jewel, monogram), `Caseback` (ring, glass, inlay, engraved ring text, six screws), `Bracelet` (`BraceletTop` and `BraceletBottom`, each with merged steel links and gold links, plus `Clasp`).
- **Registry:** `src/lib/three/watchParts.ts` maps the named nodes to the typed `watchParts` registry (`case`, `bezel`, `dial`, `crystal`, `hourHand`, `minuteHand`, `secondHand`, `crown`, `bracelet`/`braceletTop`/`braceletBottom`/`clasp`, `movement`, `caseback`, `rotor`, `balanceWheel`, gears). Each part records its rest position/rotation, so every tween starts and ends at the GLB's own values.
- **Originality:** all geometry, the "HOROLOG" wordmark, "AUTOMATIC" and "CONCEPT STUDY" text and the caseback engraving are original. No manufacturer model, logo or trade dress is reproduced.

### 2. Materials, lighting and textures

- `src/lib/three/watchMaterials.ts` tunes the GLB's PBR materials at runtime and adds procedural `CanvasTexture` maps: charcoal sunburst dial with wordmark and minute track, Geneva-striped bridge roughness, perlage mainplate roughness, brushed-steel streaks, fluted-bezel warmth and the engraved caseback ring.
- `src/lib/three/watchEnvironment.ts` builds a studio **PMREM environment** from a dark room with warm overhead, key, cool strip, kicker, rim and fill light panels, then layers warm key, rim and cool fill directional lights. Tone mapping is ACES Filmic; output is sRGB. No bloom or artificial glow.

### 3. Hero scene — `src/components/three/HeroWatch.tsx`

- One assembled watch on a real-time canvas over the hero's existing studio gradient; the campaign typography stays in HTML above it.
- Starts **face-on and upright**: `root.rotation` is zero and the camera sits on the watch axis with no yaw or pitch offset (the camera axis is only shifted sideways so the watch sits right of the headline on desktop; it is centred beneath the type on phones and portrait tablets).
- Calm idle sway around that centre (about ±7° yaw, ±1° pitch), a small pointer parallax on desktop (passive `pointermove`), and a quietly oscillating balance wheel seen through the caseback.
- **Grab to turn (desktop, mouse or pen):** press on the watch itself and drag. Horizontal drag turns it, vertical drag tilts it (pitch clamped to ±49°); on release it coasts with inertia and stays where it was left. A raycast against the model decides what counts as the watch, so the grab cursor appears only over the watch, and presses on links or buttons are ignored. The wheel and touch gestures are never captured, so scrolling stays free. Keyboard focus and screen-reader output are unchanged (the canvas is decorative; the poster keeps the alt text).
- Camera is computed from the canvas aspect: offset to the right of the headline on desktop; centred beneath the type on phones and portrait tablets.
- DPR capped at 1.75 (desktop) / 1.4 (mobile). Paused when off-screen or tab-hidden via IntersectionObserver and `visibilitychange`.
- The still poster (`public/images/hero/photo/hero-poster.jpg`, `hero-poster-mobile.jpg`, rendered face-on from the 3D scene) sits underneath until the first frame, and stays as the fallback if 3D cannot run.

### 4. Anatomy of Time — `src/components/three/AnatomyWatch.tsx` + `src/lib/three/watchTimeline.ts`

One GSAP timeline (`paused: true`, explicit `fromTo` tweens throughout so every position is exact at any progress) is scrubbed by one pinned ScrollTrigger:

| Scroll | Stage | What moves |
| --- | --- | --- |
| 0–15% | 01 Complete timepiece | Watch root turns slowly; camera starts at a three-quarter angle; calm studio turn; second hand sweeps live |
| 15–30% | 02 First reveal | Crystal lifts (12–52%), bezel rises (13–38%), crown draws out (15–33%) |
| 30–45% | 03 Dial and hands | Dial moves forward (31–54%); hour/minute/second hands separate on their own timings (32/35/38%) and fan apart |
| 45–65% | 04 Movement | Caseback moves back (44–70%), movement offsets (48–80%), rotor swings open (48–72%), gear train turns (45–85%) |
| 65–85% | 05 Exploded | Bracelet halves open and tilt (66–86%), clasp extends (67–86%); camera orbits broadside (up to 72°) so every layer is readable |
| 85–100% | 06 Reassembly | Staggered returns (85–99.5%); hands, gears and rotor reset; camera settles at a final product angle |

- **ScrollTrigger:** trigger = `#anatomy`, `start: "top top"`, `end: +=4.2 × innerHeight` on desktop (3.2× mobile), `pin: .anatomy__stage`, `pinSpacing: true`, `anticipatePin: 1`, `scrub: 0.7` desktop / `0.45` mobile, `invalidateOnRefresh: true`. Refresh runs after mount and after `document.fonts.ready`.
- **Camera:** orbit keyframes live in `src/lib/three/watchPositions.ts` (yaw, pitch, radius, target). `applyCameraRig()` in `watchEnvironment.ts` converts the rig into a perspective camera pose with mild aspect correction. Mobile uses its own radii, yaw and pitch.
- **Drag to look around:** press and drag on the canvas (mouse, pen, or a horizontal touch drag) to orbit the camera up to ±70° horizontally and ±26° vertically around the scripted view. Release lets it coast with inertia; double-click resets the free-look orbit. The orbit is added on top of the scripted camera, so scrolling still owns the disassembly. `touch-action: pan-y` keeps vertical touch scrolling native, wheel scrolling is never captured, and the wrapped canvas shows a grab/grabbing cursor.
- **Live mechanical motion:** the balance wheel keeps oscillating; the second hand sweeps clockwise (one turn per minute) on top of its scripted fan angle, driven through `parts.drive.secondHandZ` so scroll scrubbing stays exact; and the whole watch drifts gently (±3° yaw) so it never looks frozen between scroll steps.
- **Exploded offsets:** chosen from the model's real dimensions (case radius 2 cm, dial radius 1.565, bezel opening 1.60), in `EXPLODED_OFFSETS` — desktop and mobile variants.
- **Labels:** nine HTML labels (case, crystal, crown, bezel, dial, hands, movement, caseback, bracelet) with editorial notes. Their anchors are local points on the moving parts; every frame the scene projects each anchor through the camera to screen pixels and writes transform/opacity plus a `--leader` length to `[data-watch-label]` nodes, so React never re-renders during scroll. Each label has a progress window (at most two visible at once). To keep chips clear of the watch, every frame also projects the bounding box of every mesh in the model (97 meshes × 8 corners, once per frame while a label shows): the leader line grows until the chip sits past the whole watch silhouette. The placement tries the label's designed side first, then the opposite side, then a vertical callout above or below the watch (vertical leader, chip centred on the anchor and clamped to the canvas width); chips already placed are nudged apart so two never overlap. If the watch fills the canvas on every side, the chip clears just the part it names and is clamped inside the canvas. Labels are hidden at ≤900 px (and portrait tablets), where a live caption card replaces them.
- **Editorial overlays:** stage kicker/title/description, six-step stage list with active highlight, a scrub progress rail driven by the `--anatomy-progress` CSS variable, figure note, live hint, and an accessible hidden component list. All copy lives in `src/config/store.ts` (`home.anatomy`) and is generic/educational — no invented model specifications.
- **Cleanup:** cancel rAF, revert the GSAP context, kill the ScrollTrigger and timeline, remove listeners/observers, remove the CSS variable, dispose geometries/materials/textures, the PMREM target, the renderer and force context loss. Each scene parses its own GLTF copy so disposing one never touches the other; the GLB download buffer is cached once per page session.

### 5. Responsive 3D presentation

- `src/hooks/useDisplayMode.ts` resolves `desktop` / `mobile` (≤767 px) / `reduced` (prefers-reduced-motion) after mount.
- **Desktop:** hero watch right of the headline; anatomy two-column with anchored labels and stage list.
- **Mobile:** full-screen hero with a centred, face-on watch, stacked scrim and full-width CTAs (no grab on touch — the page scrolls freely); anatomy uses mobile camera radii, lower DPR cap (1.4), square canvas above a caption card and progress rail; vertical touch scrolling stays native, while a horizontal drag on the anatomy canvas turns the model.
- **Portrait tablets (768–1024 px portrait):** hero uses a centred camera and stacked layout; anatomy uses the caption layout.
- Videos, image sequences and CSS 3D are not used for the watch. Other homepage sections use photography and light ScrollReveal/CSS transitions only.

### 6. Fallbacks and reduced motion

- **No WebGL 2:** `isWebGLAvailable()` fails before any renderer is created → hero keeps its poster, anatomy renders the static exploded poster, editorial copy, note and nine-item legend. No pin.
- **Model fetch/parse error, renderer/context creation failure or `webglcontextlost`:** the scene calls `onFallback` (context creation is wrapped in try/catch, so a refused WebGL context cannot crash the page); the hero keeps its poster and the anatomy section switches to the same static presentation (and removes the pin). No empty black canvas is ever shown.
- **`prefers-reduced-motion: reduce`:** no canvases, no GSAP/ScrollTrigger pin and no watch mounts at all; hero poster + static exploded anatomy poster with legend and explanatory note.
- Loading states: a quiet "Preparing the timepiece" indicator with download progress sits over the poster while the GLB downloads.
- Fallback and loading posters are stills rendered from this project's own 3D scene (`hero/photo/hero-poster.jpg` 1600×1000 and `hero/photo/hero-poster-mobile.jpg` 546×1181 in the new face-on pose, `anatomy-poster.jpg` 1200×1200 assembled, `anatomy-exploded.jpg` 1200×1200 exploded).

### 7. Performance notes

- 91k triangles, one GLB request per session (6.38 MB raw, ~1.21 MB gzip on the wire), procedural textures generated per scene (no texture downloads).
- Render loops are suspended off-screen and when the tab is hidden; scroll work happens in the existing rAF loop, not in scroll handlers.
- No Draco/Meshopt or KTX2 compression is applied (the model has no external textures, and 1.2 MB gzipped was judged acceptable). This is the first optimisation to add if the model grows or the network budget is tight.

---

## Other interaction

- **Navigation** — transparent over the hero, solid ivory after the hero sentinel; mobile menu and search are modal dialogs with focus trapping, Escape-to-close, focus return and body scroll locking. The right-hand button reads "Visit us" and links to `/contact`.
- **Search overlay** — searches all 12 catalogue pieces and collections locally, shows quick suggestions when empty and links to results.
- **ScrollReveal** — light one-time reveals on selected blocks. Wipe variants clip their children (not the observed element) so IntersectionObserver can detect them. Reduced-motion CSS disables all reveals.
- **Catalogue** — local search, multi-select brand/category/movement/strap filters, price bands, sort (featured, price ascending/descending, newest), removable chips, empty state, and a collapsible filter panel on smaller screens.
- **Product gallery** — three photographic views per piece; thumbnail clicks, previous/next buttons, ArrowLeft/ArrowRight keys and hover zoom. Product pages use this gallery, not 3D (no suitable licensed model exists for the catalogue pieces; see limitations).
- **Product cards** — on hover-capable screens (hover + fine pointer) the “Add to bag” button appears under the card when it is hovered or when its link has keyboard focus; on touch screens it stays visible at all times.
- **Bag and checkout** — “Add to bag” on product cards and product pages, “Buy now” on the product page to open checkout directly, a slide-over bag drawer (quantity 1–5, remove, subtotal, delivery note), a bag badge in the navigation, and persistence across reloads and tabs (`localStorage` `storage` event sync). `/checkout` shows the bag (editable quantities) or, when the bag is empty, the empty-bag message plus four featured pieces under “A place to begin”. The delivery-details form has client-side validation, an error summary and focus management, then shows an order confirmation (“THANK YOU, ASHA.”) with an order reference such as `HOR-PZCOW5` and a line saying the concierge team will call to confirm and share a secure payment link. There is no payment step and no field for card, bank or UPI details. Nothing is sent over the network: this is a frontend demonstration, so the order is saved only in this browser (`localStorage`) and the bag is cleared. Delivery details typed into the form are used only in page state for the confirmation and are not stored; the order record holds the reference, time, total and item count only.
- **Enquiry form** — local validation with an error summary and focus management; a valid submit shows a "Thank you — we'll be in touch." confirmation summary. Nothing is transmitted or stored (see [Contact form](#6-contact-form)).

---

## Content honesty

The goal is a site that reads like a real boutique while still telling the truth about what it is. All customer-facing placeholder notes, repeated "sample data" labels and owner-addressed instructions have been removed; disclosure now lives in this README and in **one small line in the footer** (`storeConfig.demoNotice`), which reads:

> HOROLOG is a concept storefront. Brands, products, prices and contact details are illustrative, product photographs are credited to their photographers, and the checkout is a front-end demo that takes no payment.

What is illustrative, and where it is disclosed:

- **Boutique and contact details.** Address (HOROLOG Gallery, 14 Kala Ghoda, Rampart Row, Colaba, Mumbai 400001), phone, email, opening hours, appointment notes and social handles are fictional but realistic, set in `src/config/store.ts`. They are part of the demo content; replace them with the retailer's own details before launch.
- **Brands and products.** The eight houses are shown under their real names, and the 12 pieces are matched to real photographs of real watches. HOROLOG claims no dealership, partnership, authorisation or endorsement. Photographer credits appear on product, brand and collection pages and in [Photography credits](#photography-credits); the footer note states that brands and products are illustrative.
- **Prices, specifications and stock.** Prices (INR), specifications, "New arrival" tags and availability ("Available to order") are illustrative demo content, not offers or verified manufacturer figures. Product codes (`HOR-001`…) are internal. The single demo note covers this.
- **Product photographs.** Real, freely licensed photographs of real watches (not HOROLOG stock). Model names and specifications were matched to the watch in the photograph as described on its public source page; entries such as `seiko-presage-cocktail-time` keep an older URL slug, so the slug does not always match the model name shown.
- **Boutique imagery.** There is no photograph of a HOROLOG interior. The About, Contact and Closing images are original HOROLOG renders reused from this project's 3D stills (`craft/photo/movement.jpg`, `craft/photo/dial.jpg`, `hero/photo/hero-poster.jpg`), each captioned as an original render. This replaces the earlier stock photo of another brand's storefront. An image-generation service and free-photo sources were unavailable when this change was made; swap in real interior photographs when they exist.
- **The 3D watch.** The HOROLOG Concept Calibre on the home page is an original design study of a mechanical watch, modelled and rendered for this site. It is not a real product and not for sale. The About page says this in plain words.
- **Claims and policies.** Warranty, delivery, returns and servicing lines ("Covered by the manufacturer's international warranty", "Complimentary insured delivery across India", "14-day returns on unworn pieces", private viewings) are typical retail terms written as realistic shop copy. They are not legal terms and have not been checked against any brand or Indian consumer law. Approve, edit or remove them before a real launch.
- **Bag, checkout and enquiry form.** Frontend only. No payment is taken, no order or message is sent, nothing is stored on a server. The checkout page says no payment is taken on that page and that the concierge team calls to confirm; the enquiry confirmation thanks the sender. Both are part of the demo flow and must be connected to real services before launch (see [Contact form](#6-contact-form)).

No testimonials, awards, years of history or partnerships are shown; the only invented specifics are the boutique's own contact details and service terms listed above.

---

## Customisation guide

### 1. Store identity, contact details and copy

Edit `src/config/store.ts`. It is the single source for:

- `siteUrl`, `storeName`, `wordmark`, `tagline`, `description`, `demoNotice` (the footer line)
- `logo` monogram text (`H` + `OROLOG` by default)
- `contact`, `businessHours`, `socialLinks` (realistic fictional Mumbai details — replace with the retailer's own)
- Service copy: purchase assurances on the product page (`src/app/watches/[slug]/page.tsx`) and the HOROLOG promise lists on the About page (`src/app/about/page.tsx`)
- `navigation`, `secondaryNavigation`
- `home` section copy, including the anatomy stage copy and the nine component labels/notes
- `themeSettings` (palette mapped to CSS variables in `src/app/layout.tsx`)
- `brandList`, `featuredCollections`

After renaming the store, also check the logo mark in `src/components/ui/Logo.tsx`, `README.md`, metadata keywords in `src/app/layout.tsx`, and the footer demo line. If the catalogue size changes, update the descriptive counts in `src/app/watches/page.tsx`, `src/components/layout/SearchOverlay.tsx`, `src/config/store.ts` (brands copy, hero and featured copy) and widget labels.

### 2. Theme and typography

- Palette tokens are defined in `src/styles/base.css` (`--ivory`, `--white`, `--ink`, `--ink-soft`, `--gold`, `--gold-muted`, `--stone`, `--muted`, `--border`, plus dark-section tokens). The nine public colours are driven by `storeConfig.themeSettings` through CSS variables on `<html>`.
- CSS is split by concern: `base.css`, `layout.css`, `home.css` (hero 3D, introduction, anatomy 3D, labels, caption, fallbacks), `home-sections.css`, `catalog.css`, `product.css`, `pages.css`, all imported from `src/app/globals.css`.
- Fonts are loaded in `src/app/layout.tsx` with `next/font/google`. Change the imports there and the `--font-display` / `--font-body` variables in `base.css`.

### 3. Catalogue data

| File | What it controls |
| --- | --- |
| `src/data/brands.ts` | 8 brands: name, slug, origin, short/long copy, signature notes, image, related collection |
| `src/data/collections.ts` | 4 collections: name, number, descriptions, mood, image |
| `src/data/watches.ts` | 12 watches: prices, categories, specs, descriptions, image paths, collection, flags, helpers and price bands |
| `src/data/photoCredits.ts` | Photographer, licence and source URL for every real photograph (products, collections, editorial) |
| `src/types/*.ts` | TypeScript shapes for products, brands and collections |

To add a watch: add an entry to `watches` in `src/data/watches.ts` (unique `slug`, `id`, and `sampleCode`), add its three photos in `public/images/watches/photo/`, add a credit in `src/data/photoCredits.ts`, and ensure its `brandSlug` and `collection` match existing entries. Routes, sitemap, filters, search, featured grids, related pieces and brand/collection pages update automatically.

### 4. Images

Public image layout:

```
public/models/horolog-watch.glb                                 original 3D watch (generated)
public/images/
  hero/photo/hero-poster.jpg (1600×1000), hero-poster-mobile.jpg (546×1181)   face-on stills from the 3D hero
  anatomy/anatomy-poster.jpg (1200×1200 assembled), anatomy-exploded.jpg (1200×1200 exploded)
  editorial/photo/intro.jpg (900×1200)                                    real photograph
  collections/photo/the-classics.jpg, modern-icons.jpg, everyday-elegance.jpg  (900×1200, real photographs)
  collections/photo/automatic-masterpieces.jpg                    (900×1200, 3D exploded still)
  craft/photo/movement.jpg, dial.jpg, crown.jpg, bracelet.jpg     (900×1200, 3D stills)
  watches/photo/<slug>.jpg, <slug>-detail.jpg, <slug>-close.jpg   (900×900, 3 real-watch photos per piece)
```

The hero, anatomy, craftsmanship and Automatic Masterpieces images are stills captured from the 3D watch (see §5). They are also reused as editorial imagery: About uses `craft/photo/movement.jpg`, Contact uses `craft/photo/dial.jpg`, and the home Closing background uses `hero/photo/hero-poster.jpg`. No stock photo of another brand's storefront is used anywhere. Every other image is a real photograph of a real watch, cropped (square for products, 3:4 for collections and the editorial intro) and re-encoded as JPEG from a freely licensed source photo on Flickr or Wikimedia Commons — see [Photography credits](#photography-credits). If you have your own boutique or team photographs, add them under a new file name in `public/images/editorial/photo/` and update the `src` in `src/app/about/page.tsx`, `src/app/contact/page.tsx` and `src/components/sections/ClosingSection.tsx`. The photos sit in versioned `photo/` folders so their URLs differ from earlier renders and caches (browser or CDN) never serve an old image for a new one.

To use your own product photography:

1. Replace the files in `public/images/watches/photo/`, `collections/photo/` and `editorial/photo/` (keep the names, or update the paths in `src/data/watches.ts`, `collections.ts`, `brands.ts` and the section components).
2. Use consistent square crops for products (900–1200 px JPEG/WebP, quality ~85). `next/image` handles resizing and format negotiation.
3. Update `imageNote`, alt text, `imageAlt` and the credit in `src/data/photoCredits.ts` so they match the new images and photographer.

### 5. Replacing or restyling the 3D watch

- **Model contract:** the runtime expects a GLB whose root is named `HorologWatch` and whose key nodes match `PART_NODE_NAMES` in `src/lib/three/types.ts` (Case, Bezel, Crystal, Dial, HourHand, MinuteHand, SecondHand, Crown, Movement, Balance, Rotor, Caseback, BraceletTop, BraceletBottom, Clasp, gears `Gear_*`, `BalanceWheel`). A properly licensed GLB with separate parts can replace the file if those names are mapped in `watchParts.ts` and `PART_NODE_NAMES`.
- **Exploded layout, camera keyframes, label anchors/windows:** `src/lib/three/watchPositions.ts` (desktop and mobile variants).
- **Motion choreography and reassembly:** `src/lib/three/watchTimeline.ts`.
- **Materials and procedural maps:** `src/lib/three/watchMaterials.ts`. **Lighting/studio env:** `src/lib/three/watchEnvironment.ts`.
- **Generator:** edit `scripts/build-watch-model.mjs` and run `npm run model` to rebuild `public/models/horolog-watch.glb` (Node needs no extra packages beyond the installed `three`).
- **Posters and editorial stills:** after changing the model, lighting or poses, capture new stills of the WebGL canvases (hero desktop 1440×900 at 2× for 1600×1000, hero mobile 390×844, anatomy assembled and exploded at 1200×1200, craft views at 1200×1600 cropped to 900×1200) and save them over the files in `public/images/hero/`, `public/images/anatomy/`, `public/images/craft/photo/` and `public/images/collections/photo/automatic-masterpieces.jpg`.

### 6. Contact form

`src/components/contact/EnquiryForm.tsx` is styled and worded like a live shop form but is **still frontend-only**:

- Client-side validation: name (≥ 2 chars), email format, optional phone (basic pattern), subject, optional piece, message (≥ 10 chars), consent checkbox.
- On submit it moves focus to the error summary (if invalid) or to a confirmation heading ("Thank you — we'll be in touch.").
- No network request is made and nothing is stored. The success message is the same one a live form would show, so **wire a backend before launch**: add a server action or API route (e.g. `src/app/api/enquiry/route.ts`), send the payload to your CRM or email provider, and add failure states and spam protection. The privacy line ("We use your details only to answer this enquiry.") is placeholder business copy and must match your real privacy policy.

### 7. SEO and metadata

- `src/app/layout.tsx` sets `metadataBase` from `storeConfig.siteUrl`, title template, description, Open Graph and Twitter defaults. The OG/Twitter image is the 3D hero still (`/images/hero/photo/hero-poster.jpg`, 1600×1000).
- `src/app/sitemap.ts` builds URLs for all static, brand, collection and product pages from `storeConfig.siteUrl`.
- `src/app/robots.ts` and `src/app/icon.svg` are already generated.
- Per-page metadata lives in each route's `page.tsx` (product/brand/collection pages derive titles and descriptions from the catalogue data).

### 8. Deploying

1. The GitHub repo is `shubrat42/horolog` and the Vercel project is `horolog` (scope `its-easy`), connected to that repo with production branch `main`.
2. Vercel's defaults work: build `npm run build`, output handled by Next.js, no environment variables required. The 3D bundle (`three` and the scene modules) is client-only and code-split via `next/dynamic`.
3. `storeConfig.siteUrl` is set to `https://horolog-six.vercel.app`. If you add a custom domain, update it in `src/config/store.ts` and push.
4. A fresh clone can be linked with `vercel link` and deployed with `vercel deploy --prod`.
5. Before any real launch: replace the fictional boutique details, service copy, catalogue data and prices with the retailer's own; wire the enquiry form to a backend; replace the checkout with a payment provider and server-side orders; and have the brand, policy and legal copy reviewed.

---

## Project structure

```
src/
  app/                    Next.js App Router routes, layout, sitemap, robots, 404
  components/
    animations/           ScrollReveal (the only remaining animation helper)
    three/                HeroWatch, AnatomyWatch, WatchPartLabels, WatchLoading
    layout/               Navigation, MobileMenu, SearchOverlay, Footer, PageHero
    cart/                 CartProvider, CartButton, CartDrawer, QuantityStepper, AddToCartButton/ProductPurchasePanel, CheckoutClient
    products/             CatalogueBrowser, ProductCard/Grid, ProductGallery, BrandIndex, BrandWatches
    sections/             HeroSection, AnatomySection, Introduction, Brands, Collections,
                          Craftsmanship, FeaturedWatches, Closing
    contact/              EnquiryForm
    ui/                   Button, Logo, small primitives
  config/store.ts         Central white-label configuration (incl. anatomy stage and label copy)
  context/CartContext.tsx Shopping bag state, localStorage persistence, cross-tab sync
  data/                   Brands, collections, watches, photo credits and helpers
  hooks/                  useDisplayMode, useDialogFocus
  lib/
    gsap-client.ts        Dynamic GSAP + ScrollTrigger loader
    three/
      types.ts            Part keys, node-name map, rig/stage/label types
      loadWatchModel.ts   Cached GLB fetch + per-scene parse, WebGL 2 check
      watchParts.ts       Object registry, rest transforms, reset, disposal
      watchMaterials.ts   Runtime material tuning + procedural CanvasTextures
      watchEnvironment.ts Studio PMREM env, lights, renderer, camera rig, disposal
      watchPositions.ts   Stages, exploded offsets, camera keyframes, label definitions
      watchTimeline.ts    Single scrubbed GSAP timeline
  styles/                 Design system CSS (split by area; cart.css holds the bag drawer and checkout styles)
  types/                  Product, Brand, Collection types
scripts/
  build-watch-model.mjs   Procedural generator for public/models/horolog-watch.glb
public/
  models/horolog-watch.glb
  images/                 hero+anatomy 3D stills; photo/ folders: watches, collections, craft, editorial
_work/                    Dev-only tooling (gitignored): source stills, stock sources, Python scripts
```

GSAP and ScrollTrigger are loaded only in the browser via dynamic `import()` in `src/lib/gsap-client.ts`, after hydration. The Three.js scenes and the model loader are dynamically imported with `ssr: false` so no WebGL code runs on the server.

---

## Assets, credits and licensing notes

### Original 3D watch model

`public/models/horolog-watch.glb` is generated by the committed `scripts/build-watch-model.mjs` from mathematical primitives and original canvas-drawn textures created at runtime. It uses no third-party meshes, textures, HDRIs or brand marks, so it carries no third-party licence obligations. It is an illustrative concept object, not a replica of any commercial watch.

### Captured 3D stills

`public/images/hero/photo/hero-poster*.jpg`, `public/images/anatomy/anatomy-*.jpg`, the four `public/images/craft/photo/*.jpg` stills and `public/images/collections/photo/automatic-masterpieces.jpg` are stills captured from this project's own runtime WebGL scene and contain the same original model. They are not photographs and carry no third-party licence obligations. The About, Contact and Closing images reuse three of these stills (`craft/photo/movement.jpg`, `craft/photo/dial.jpg`, `hero/photo/hero-poster.jpg`) and are captioned as original HOROLOG renders. The earlier stock photograph of another brand's storefront (`editorial/photo/boutique.jpg`) has been deleted and its credit removed.

### Photography credits

All product, collection and editorial-intro images are photographs by third-party photographers, used under the licences shown below. Every product, collection and brand page shows the credit line and links to the source. Images were cropped to the site's aspect ratios and re-encoded as JPEG; no other edits were made. Where the licence is ShareAlike (CC BY-SA), the cropped version is offered under the same licence. Brand page hero images reuse one product photo of that brand.

| Output usage | Photographer / author | Licence | Source |
| --- | --- | --- | --- |
| Rolex Datejust 36 product (3 crops) | hypo.physe | CC BY-SA 2.0 | flickr.com/photos/hypophyse/4788440734/ |
| Rolex Submariner Date product (3 crops) | hypo.physe | CC BY-SA 2.0 | flickr.com/photos/hypophyse/3909708617/ |
| Omega Constellation product (3 crops), editorial intro, Brands hero | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/38326420916/ · intro: flickr.com/photos/johnsonwatchco/37109994990/ |
| Longines Master Collection product (3 crops) | Nghị Trần | CC BY 2.0 | flickr.com/photos/b3kool/1400338145/ |
| Tissot Le Locle product (3 crops) | sedu riku | Public Domain Mark 1.0 | flickr.com/photos/185966777@N03/49205103111/ |
| Tissot PR 100 product (3 crops) | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/33868198564/ |
| Rado Captain Cook product (3 crops) | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/35091343912/ |
| Rado True Round product (3 crops) | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/35091343792/ |
| Seiko Presage Cocktail Time product (3 crops) | Duc Ly | CC BY-SA 2.0 | flickr.com/photos/ducly/3596355088/ |
| Titan Regalia product (3 crops) | Joydeep | CC BY-SA 3.0 | commons.wikimedia.org/wiki/File:Sonata_wrist_watch.jpg |
| Titan Stellar product (3 crops) | KuwarOnline | CC BY-SA 3.0 | commons.wikimedia.org/wiki/File:Titan_Octane_Series_Watch.jpg |
| Casio Edifice product (3 crops) | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/34548714602/ |
| The Classics collection image | sedu riku | Public Domain Mark 1.0 | flickr.com/photos/185966777@N03/49205103111/ |
| Modern Icons collection image | Johnson Watch | Public Domain Mark 1.0 | flickr.com/photos/johnsonwatchco/34447947603/ |
| Everyday Elegance collection image | Joydeep | CC BY-SA 3.0 | commons.wikimedia.org/wiki/File:TITAN_watch.jpg |

Notes:

- The credited photographer is not necessarily the watch brand or the watch owner; a photographer's licence covers the photograph, not the brand names or trade marks visible in it.
- Source photos on Flickr and Commons are generally 640–1024 px on the long edge, so the 900×900 crops are upscaled slightly. Replace them with higher-resolution owned photography for a real launch.
- Collection and product names describe the watch visible in the photo as identified on its public source page; the older illustrative renders that previously filled these slots are no longer used on the site. The About, Contact and Closing images are original HOROLOG 3D renders, not photographs, and need no third-party credit.

### Fonts

Cormorant Garamond and Manrope are served through `next/font/google` at build time.

---

## QA performed

Verified locally against the production build (`npm run build`, Next.js 16.5.3, `tsc --noEmit` clean) in headless Chrome via agent-browser, using `npm run start` on `127.0.0.1:3100` or `:3111`:

- **Real-shop copy pass (this change):** text of `/`, `/watches`, `/watches/omega-constellation`, `/collections`, `/collections/the-classics`, `/brands`, `/brands/rolex`, `/about`, `/contact` and `/checkout` grepped for placeholder/sample/illustrative/demo wording: only the single footer demo note remains. Screenshots reviewed for About, Contact, the home Closing band, the product page (purchase panel, assurances, specification table) and both checkout states. The old boutique photo is deleted and About/Contact/Closing use original renders, captioned as such.
- **Anatomy labels, new placement (1440×900):** at progress 0.20 (crystal, crown), 0.40 (bezel, dial), 0.55 (movement) and 0.75 (bracelet) every visible chip sat outside the watch silhouette; side chips were replaced by top/bottom callouts with vertical leaders where the watch filled the canvas width (chip rectangles and class names read from the DOM, four screenshots reviewed).
- **Bag and checkout copy:** empty `/checkout` shows the empty-bag message plus four featured pieces under “A place to begin”. Add-to-bag on `/watches` is hidden on a fine-pointer desktop until the card is hovered (`opacity 0 → 1`, `visibility hidden → visible`) and stays visible on an iPhone 15 emulation profile (`hover: none`, no horizontal overflow). A filled checkout form placed an order: “Order confirmed”, “THANK YOU, ASHA.”, total ₹6,75,000, concierge-callback copy.
- **Enquiry form:** a valid submit showed “Enquiry received”, “THANK YOU — WE'LL BE IN TOUCH.” and “Thank you, Asha…”, with no demo/owner instructions left. Navigation shows “Visit us” linking to `/contact`; search overlay reads “Featured pieces” with no sample-price labels.
- **Mobile (iPhone 15 profile, 393 px):** home and `/watches` have no horizontal overflow (`scrollWidth` equals viewport); hero tag reads “The HOROLOG Concept · Real-time 3D · Drag to turn”.

- **Model:** GLB parses with the expected hierarchy (157 nodes, 97 meshes, 91,409 triangles, 14 materials); the registry exposes 18 named nodes (case, lugs, bezel, crystal, dial, crown, three hands, movement, rotor, balance and balance wheel, caseback, bracelet with its two halves and clasp) plus the six-gear train.
- **Hero (1440×900 desktop, 390×844 mobile):** `hero-watch` reaches `data-ready="true"`, WebGL canvas renders the watch, `hero__live` tag appears, poster is hidden, no console errors; pointer parallax and idle rotation are code-driven (not separately measured).
- **Anatomy desktop (1440×900):** section pins (pin spacer 4680 px = 900 + 4.2×900); sampled progress 0.03 / 0.22 / 0.30 / 0.36 / 0.50 / 0.58 / 0.66 / 0.76 / 1.0 returned `--anatomy-progress` values equal to the scroll target and switched the stage list/copy correctly. Screenshots reviewed at assembled, first reveal (crystal/bezel/crown away), dial stage, movement stage, exploded view and reassembled final. Labels appeared in their windows and flipped sides so none were clipped.
- **Reverse + pin release:** scrolling from 0.78 back to 0.25 returned progress 0.2500, stage "First reveal" and the crystal + crown labels — the same state as forward at 0.25. Scrolling 500 px past the pin end left the stage at `top: -500px`, `position: relative`, with the Brands section next; scrolling back into the section re-pinned it at `top: 0` with the correct mid-progress.
- **Anatomy mobile (390×844, touch device profile):** no horizontal overflow, mobile camera and DPR cap active, labels replaced by the caption card; caption count/title matched stages at 0.03 / 0.30 / 0.56 / 0.80 / 1.0; screenshots reviewed for assembled, first reveal, movement and exploded.
- **Tablet (820×1180 portrait):** layouts adapt (hero centred, anatomy caption layout), no horizontal overflow.
- **Reduced motion (`prefers-reduced-motion: reduce`):** zero canvases, no `.hero-watch` / `.anatomy-watch`, no pin spacer; hero poster visible; anatomy shows the exploded poster, note and nine-item legend.
- **WebGL unavailable (mocked `getContext("webgl2") → null`):** hero phase becomes `fallback`, anatomy renders `anatomy--static anatomy--fallback` with the exploded poster and legend, no pin, no console errors.
- **GLB blocked (request aborted):** hero phase becomes `fallback`, anatomy switches to the static exploded poster + legend with no pin.
- **Hero face-on pose (production build, headless Chrome):** the watch starts upright and face-on at 1440×900, 1280×800, 1024×768 and 390×844; reviewed via screenshots — no overlap with the headline or supporting copy, no horizontal overflow (`scrollWidth` equals the viewport). Narrow desktop windows (< 1.45 aspect) use the smaller, further-right camera.
- **Hero grab-to-turn (1440×900, mouse):** hovering the watch adds `is-watch-hover` and `cursor: grab` to `.hero__stage`; press + drag adds `is-watch-drag` with `cursor: grabbing`, and screenshots before/after a 180 px rightward drag show the watch turned well past the side; on release both classes clear and the watch coasts. The hero CTA still navigates to `/watches` after the change, and scrolling is never captured (wheel untouched; no touch handlers).
- **Anatomy polish (1440×900):** two screenshots 13.5 s apart at progress 0 show the second hand moved about 78° clockwise (6°/s, one turn per minute). Dragging on the canvas at progress 0 and at 0.75 adds `is-dragging` and orbits the camera (screenshots reviewed); page scroll position and `--anatomy-progress` stayed at 0.7500 during and after the drag. Double-click resets the free-look orbit (screenshots reviewed). Label chips were reviewed at 0.2, 0.55 and 0.75 with the stronger backdrop.
- **Hero posters:** regenerated face-on from the 3D scene at 1600×1000 and 546×1181 with a temporary internal route (`/poster-studio`, deleted after capture) and written to `public/images/hero/photo/`; the old root hero posters were removed and the OG/Twitter image path in `layout.tsx` now points to the new file (HTTP 200).
- **Mobile anatomy (390×844):** loads live with the caption card (`01 / 06`) and progress rail; `touch-action: pan-y` keeps vertical scrolling native while a horizontal drag turns the model (the touch drag itself was not exercised on a physical device).
- **Posters:** regenerated from the running 3D scene via `preserveDrawingBuffer`, composited over the stage gradients and saved at 1600×1000, 546×1181, 1200×1200 and 1200×1200.
- **Craftsmanship and Automatic Masterpieces stills:** re-captured from the 3D watch at 900×1200 (movement close-up with floating dial and bezel, dial three-quarter, crown drawn out, rear bracelet/clasp view, and a diagonal exploded view for the collection card). The four craftsmanship images and the Automatic Masterpieces card were reviewed in the local production build at 1440×900; the old AI crops are no longer used on the site.
- **Real-watch photographs (local production build, 1440×900):** `/watches` grid (12 cards, 12 “Add to bag” buttons, new `photo/` image URLs), product page gallery (Omega Constellation), homepage introduction, collections row and featured grid, and product cards were screenshotted and reviewed. Credits appear on product, collection and brand pages.
- **Bag flow:** “Add to bag” from a product card opens the drawer with focus on the close button and body scroll locked; the bag badge updates (`Open bag, 1 item`), quantity “+” changes the line quantity and subtotal (₹9,85,000 → ₹19,70,000 for 2), and the bag persists across page navigation and reloads. The product page quantity selector and “Add to bag” added 2 more of a second piece; `/checkout` listed 2 lines totalling ₹33,20,000.
- **Demo checkout:** submitting the empty form showed 7 field errors and moved focus to the first invalid field; a filled form placed a demo order (reference `HOR-PZCOW5`, total ₹33,20,000, 2 lines), cleared the bag (`Open bag, empty`), showed “THANK YOU, ASHA.” and stored only the order summary (reference, time, total, item count) in `localStorage`. No network request is made and no payment fields exist. No console errors were logged in the flows run on this build.
- **Other routes and interactions** (from the earlier build, code unchanged unless noted above): all routes including `/checkout` generated; catalogue filters/sort/search, product gallery, enquiry form validation, search overlay, mobile menu dialog and 404 behaviour were verified in earlier passes. `/about`, `/collections`, `/brands` and `/contact` were updated for the new photos and credits but were not individually screenshotted after the change; mobile (390×844) views of the new bag and checkout were not screenshotted either.

**Not checked:** real Safari/Firefox or physical mobile-device rendering (including touch-drag orbit on a real touch screen), true GPU frame-rate/FPS measurements, Lighthouse/Core Web Vitals, screen-reader passes, formal WCAG audit, or visual review of every one of the 12 product pages. Headless Chrome uses software rendering, so the 3D frame rate on real hardware was not measured.

---

## Known limitations and honest handover

1. **3D model is original, not sourced.** No free, login-free third-party watch GLB with full component separation and a suitable licence was found. The watch in the browser is generated by the committed script; it is an illustrative concept, not a scan or replica of a real product. If a licensed, properly separated GLB becomes available, it can replace it through the node-name contract described above.
2. **No 3D on product detail pages.** The brief allowed an interactive 3D model there only if a suitable asset existed; since the catalogue pieces have no licensed separated models, product pages keep the premium image gallery.
3. **WebGL 2 required.** Three.js r188 needs WebGL 2. Browsers without it (or with GPU blocklisted) receive the static poster + legend fallback; this is by design, not a functioning 3D experience.
4. **Model weight and compression.** The GLB is 6.38 MB raw (~1.21 MB gzip), uncompressed geometry with 14 materials and no external textures. Draco/Meshopt/KTX2 were not applied; add them if the model grows.
5. **Label layout constraints.** On desktop, component labels are limited to at most two at once; each chip is pushed clear of the whole watch silhouette (side first, then above/below as a vertical callout with a longer leader), nudged apart from other chips, and clamped inside the square canvas as a last resort. On ≤900 px and portrait tablets anchored labels are hidden in favour of the caption card and stage copy.
6. **Poster regeneration is manual.** The four fallback/OG posters are stills captured from the running scene; if you change the model, materials or camera, recapture them as described in §5 above.
7. **Frontend demo shop only.** The bag and checkout are a frontend demonstration. There is no backend, authentication, payment gateway, order fulfilment, inventory, CMS or order management. “Buy now” and “Proceed to checkout” lead to a browser-only form; placing an order writes to this browser only. A real shop needs a payment provider, server-side order storage, tax/shipping rules and confirmation emails.
8. **Enquiry form is not wired.** The form validates and shows a thank-you confirmation entirely in the browser; it sends and stores nothing. A real transport (API/CRM/email) and spam handling must be added before launch. The copy presents the form as live, so this is the first thing to connect.
9. **Illustrative catalogue data over real photographs.** Prices (INR), specifications, badges ("New arrival") and availability wording ("Available to order") are illustrative demo content, not quotes, stock or verified manufacturer figures. Product photographs are real, freely licensed photographs of real watches, but their resolution and crop quality vary, the watches are not HOROLOG stock, and model names/specs were matched from the photo's public description (some URL slugs still use older names, e.g. `/watches/seiko-presage-cocktail-time` shows a Seiko 6309-7040). Replace data and imagery together for a real catalogue.
10. **Fictional boutique details and service terms.** Address, phone, email, hours, social links and the warranty/delivery/returns/servicing lines are realistic demo copy, not real business information or legal terms. Approve or replace them before launch.
11. **Photo licences are not brand permissions.** The photographers' licences (CC BY, CC BY-SA, Public Domain Mark) allow reuse of the photographs with credit, not use of the watch brands' trade marks; some CC BY-SA crops must stay under the same licence if redistributed. This is not legal advice.
12. **Fonts and external assets.** Fonts are fetched at build time by `next/font`; the repo pins no local font files. If the build environment has no network access to Google Fonts, Next will fail or fall back per its font loader configuration.
13. **Public demo deployment only.** The site is deployed on Vercel at `https://horolog-six.vercel.app` under the owner's Vercel scope, connected to the public GitHub repo `shubrat42/horolog`. It has no custom domain, analytics or monitoring. The only on-site demo disclosure is the small footer line.
14. **Not a legal/compliance package.** Privacy policy, terms, cookie consent, accessibility statement and brand-use permissions are not included. Have counsel review any real launch that uses third-party brand names.

---

## Handover checklist for a real launch

- [ ] Replace fictional boutique details, hours, social links and the service copy (purchase assurances, HOROLOG promise) with the retailer's own; set `siteUrl`.
- [ ] Obtain and add authorised brand/product photography and real boutique interior photos; replace catalogue data, prices and specs.
- [ ] For a real shop, connect a payment provider and server-side order storage/fulfilment; the current bag and checkout are browser-only.
- [ ] Confirm brand-use permissions and add privacy/terms pages appropriate to India (DPDP Act) and your business.
- [ ] Wire the enquiry form to a real backend or CRM; add spam protection and failure handling.
- [ ] Run a real-device, accessibility and performance pass (including real GPU frame-rate tests of the 3D scenes); run Lighthouse on the production deployment.
- [ ] Connect a custom domain in Vercel, update `siteUrl` in `src/config/store.ts`, and push.

---

© 2026 HOROLOG concept showcase. Brand names are the property of their respective owners and are used only to identify watchmakers in this unaffiliated frontend demonstration.
