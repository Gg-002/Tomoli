# TOMOLI Website — AGENTS.md

> Static B2B lead-generation website for a Foshan (China) garment manufacturer. 4 pages, vanilla HTML/CSS/JS, **7 languages**, no build step. This file replaces the earlier Codex-style AGENTS.md.

Last verified against the code: **2026-12-14** (assets at `?v=87`).

---

## 1. Project at a glance

- **What**: one direct gateway to specialised garment manufacturing in Foshan, Guangdong — children's apparel first, plus adult apparel, knitwear, sportswear and denim. OEM / ODM, "since 2000" positioning.
- **Audience**: overseas buyers — independent brands, e-commerce sellers, wholesalers, sourcing teams.
- **Stack**: static front-end plus a small Node/Express backend for the inquiry form (`server/`, SQLite, PM2 on the VPS). The static pages need no build step; the backend is optional for local preview.
- **Form**: `contact.html` posts JSON to `SITE_CONFIG.formEndpoint` (`https://www.tomoliapparel.com/api/inquiry` in production). Validation lives in `form-core.js` (shared with the server), a hidden `website` field is the honeypot, and results render in `.form-status`.
- **Languages**: 7 — `en` (default), `id`, `th`, `ru`, `ar` (RTL), `zh-TW`, `tl`. Contract in §9.
- **Brand voice**: confident, industrial, direct. No hype words, no invented numbers.
- **Preview**: `python3 -m http.server 8080` from this folder, then open `http://127.0.0.1:8080`. Any static server works; there is nothing to build.

### Pages

| # | File | `<title>` | Sections, in order |
|---|---|---|---|
| 1 | `index.html` | TOMOLI \| Your Direct Gateway to Garment Manufacturing | `.page-hero.home-hero` → `#why-us` → `.section.dark` ("What we offer") → `#start` CTA band |
| 2 | `products.html` | Products \| TOMOLI | `.page-hero` → `#children` → `#adult` (`.section.dark`) |
| 3 | `about.html` | About Us \| TOMOLI | `.page-hero` → `#intro` → `#features` (dark) → `#facility` |
| 4 | `contact.html` | Contact \| TOMOLI | `.page-hero` → `#location` → `#message` (dark) |

Home is the only page with `og:` tags (no `og:image`, no `canonical`, no favicon anywhere).

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Markup | HTML5, one file per page, mostly one long line per section |
| Styles | single `styles.css` (~33 KB, hand-written, no preprocessor) |
| Scripts | `script.js` (i18n dictionary + nav/reveal/gallery/form/WhatsApp) + `form-core.js` (inquiry validator shared with the backend) |
| Images | local WebP under `images/opt/` (originals kept in `images/`; ~6.9 MB served vs ~126 MB of sources) |
| Fonts | Google Fonts via `@import` at the top of `styles.css`: Barlow Condensed (500–800) + DM Sans (400–600) |
| Build | none for the static site; the backend needs one `npm install` in `server/` |
| Backend | `server/` — Node + Express, SQLite storage, rate limiting, `POST /api/inquiry` on port 8787 |
| Deploy | nginx + PM2 on a Vultr VPS (`deploy/`), plus a GitHub Pages workflow for the static copy |
| Version control | git, branch `master`, remote `github.com/Gg-002/Tomoli` |

---

## 3. File map

```
index.html          home: hero, why-us, what-we-offer, closing CTA
products.html       2 categories: children (93 photos) + adult (21 photos), click-to-zoom lightbox
about.html          intro + stats + factory video, 5 core features, facility thumbnails
contact.html        location info + map, inquiry form (posts to the backend)

styles.css          every style; design tokens in :root
script.js           SITE_CONFIG, I18N (7 × 91 keys), nav, reveals, lightbox, map facade, form submit, WhatsApp

images/
  logo/tomoli-logo.png
  home/             12 files — hero + why-us / what-we-offer photos
  products/children/ 93 product photos
  products/adult/    21 product photos
  about/             10 files — feature photos + facility shots
  contact/           1 file — contact hero
  opt/               generated WebP the HTML points at (135 files, ~6.9 MB)
media/              about-720.mp4 (git-ignored, uploaded separately)

form-core.js        shared inquiry validator (browser + Node server)
server/             Node/Express + SQLite backend for POST /api/inquiry
deploy/             nginx + PM2 production config for the VPS
.github/workflows/  GitHub Pages deployment workflow
docs/               contact-form design spec
scripts/            legacy one-off Python helpers (Windows paths, not wired into the site)
README.md           pre-launch checklist (currently stale — see §16)
AGENTS.md           this file (CLAUDE.md is a pointer)
```

---

## 4. Design system

### 4.1 Colour tokens (`:root`)

| Token | Value | Used for |
|---|---|---|
| `--ink` | `#1a2b3c` | body text, dark sections, utility bar, footer text |
| `--ink-deep` | `#0e1a25` | deepest dark accents |
| `--paper` | `#faf6f0` | page background |
| `--orange` | `#ff5a1f` | eyebrows, links, CTAs, numbers, focus rings |
| `--muted` | `#5a6b7a` | secondary copy, leads on light |
| `--line` | `rgba(26,43,60,.10)` | borders and dividers |
| `--white` | `#ffffff` | cards on dark, button text |
| `--max` | `1240px` | container max width |

Pastel accents (page heroes and the CTA band):

| Token | Value | Where |
|---|---|---|
| `--mint` / `--mint-deep` | `#e6eee2` / `#b8d0b8` | `.page-hero` gradient |
| `--blush` / `--blush-deep` | `#fce8e0` / `#f5c8b6` | `.cta-band` gradient |
| `--sky` / `--sky-deep` | `#e3edf4` / `#b8d0e3` | available accent |
| `--cream` / `--cream-deep` | `#f7eedb` / `#e8d4a8` | available accent |
| `--warm` / `--warm-deep` | `#fef0d4` / `#f5d28a` | available accent |
| `--sage` | `#bcc8bb` | image placeholders |

- Dark sections are `.section.dark` (background `--ink`, white text; `.dark .lead` turns `#aab5b1`).
- The footer is **not** dark: `#f3eee5` cream with ink text.
- WhatsApp green `#25D366` is now unused: the floating button was removed (only the dead `.whatsapp-float` rule still references it).

### 4.2 Typography

- **Display**: `'Barlow Condensed', sans-serif`, weight 800, uppercase, letter-spacing -0.025em, line-height 0.92 — the `.display` class.
- **Body**: `'DM Sans', sans-serif`, 16px / 1.6, weights 400–600.
- `.section-title`: `clamp(44px, 6vw, 82px)`, max-width 850px.
- `.page-hero-text h1, h2`: `clamp(36px, 4.5vw, 72px)`, max-width 560px.
- `.lead`: `clamp(18px, 2vw, 23px)`, colour `--muted`.
- `.eyebrow`: 13px, 700, uppercase, `--orange`, with a 28×2px rule (`::before`).
- Mobile hero title is 34px (see the 680px block).

### 4.3 Layout and components

- Container: `width:min(calc(100% - 40px), 1240px)` (28px gutters below 680px).
- `.section`: 110px vertical padding + top border; 75px below 680px.
- `.section-head`: flex row, title left / lead right (stacks below 680px).
- Cards: `.offer-card` (home), `.product-card` (products, 3:4 `object-fit:contain`), `.feature-card` (about, dark), `.thumb-card` (facility, 3:2 `cover`).
- Buttons: `.btn` base, `.btn-primary` (orange fill, ink text — CTA band), `.btn-outline` (white, ink border), `.btn-start` (orange, white text — header), `.btn-wa-outline` (white, ink border — header).
- Focus styling is thin: form fields get `outline:3px solid rgba(255,90,31,.25)`, `.lang-select` gets a 2px orange outline, and `.skip-link` appears on focus. There is no global `:focus-visible` ring — treat that as an a11y item (§14).
- Products grid uses `direction:rtl` so cards fill right-to-left; do not "fix" it without checking the visual order.

### 4.4 Motion

- `.reveal` + `.visible` are wired in `initReveals()` with an IntersectionObserver (threshold 0.12, unhooks after first hit).
- With no JS every `.reveal` element still renders (a later `.reveal{opacity:1;transform:none}` rule neutralises the animation), so content is never hidden.
- `prefers-reduced-motion: reduce` kills transitions and smooth scrolling.

---

## 5. Page anatomy

### 5.1 Home (`index.html`)

1. **Hero** — `.page-hero.home-hero`: copy left (eyebrow "Guangdong, China", h1 "One-Stop Children Apparel Manufacturer in China", lead), image right (`images/home/hero-1.png`). 2 columns, `min-height:540px`, gradient `--paper` → `--mint`.
2. **Why us** (`#why-us`) — 4 `.offer-card`: integrated supply chain, competitive pricing, flexible volumes, process & quality control. Photos alternate above/below the text (`.offer-image` / `.offer-image-top`).
3. **What we offer** (`.section.dark`) — 4 `.offer-card`: 30+ years, product specialisation, OEM & ODM, production capacity.
4. **Closing CTA** (`#start`) — see §8.

### 5.2 Products (`products.html`)

- `.page-hero` with h2 "From Fabric to Diverse Finishes" + lead (text lives under `products.hero.*`).
- `#children` — light section, `.product-grid` (5 columns) of `.product-card` figures: photo + `<figcaption>` caption. 93 photos.
- `#adult` — `.section.dark`, same grid, 21 photos.
- **Lightbox**: `.lightbox` dialog at the end of `<body>`; `initGallery()` opens it when any `.product-card` is clicked, closes on ×, backdrop click or Escape. Cards get `cursor:zoom-in`; images are 3:4 `object-fit:contain` so cut-out product shots keep their background.
- Product captions are **English only** (not i18n keys) — they are photo labels, e.g. "Two-Piece Set".

Add a product photo:

```html
<figure class="product-card">
  <img src="images/opt/products/children/kids-example-01.webp"
       loading="lazy" decoding="async" alt="Caption in words">
  <figcaption>Two-Piece Set</figcaption>
</figure>
```

### 5.3 About (`about.html`)

1. `.page-hero`.
2. `#intro` — prose block, `.about-stats` with four claims (30+ years, 100,000+ m², 500+ workers, 100+ sewing & knitting machines), and `.about-video` playing `media/about-720.mp4` (1280×720, H.264/AAC, ~26 MB, `preload="metadata"`, poster `images/opt/about/video-poster.webp`). The 1.5 GB 4K source is not in the repo.
3. `#features` (`.section.dark`) — 5 `.feature-card` steps: development & sampling → order budget & planning → order follow-up → independent QC & packing → shipping & export support. 4-column grid; one wide card spans 2.
4. `#facility` — 4 `.thumb-card` figures with captions (factory base, machinery, QC, packing).

> `media/about-720.mp4` is git-ignored (the 1.5 GB 4K source is not in the repo either). Upload it once per deployment; without it the player shows only the poster.

### 5.4 Contact (`contact.html`)

1. `.page-hero` with h1 "Let's start your project." + lead.
2. `#location` — intro prose, `.contact-info` with two items (Location / Email Address), then `.map-wrap` — a click-to-load facade (`.map-card`) with the address, a `map.load` button and `Google Maps` / `Amap` links. `initMapFacade()` swaps in the Google iframe only after the click, so visitors in blocked regions get the address card instead of a blank square.
3. `#message` (`.section.dark`) — `form.inquiry-form` with four fields:

| Field | Attribute notes |
|---|---|
| Name | `required`, `autocomplete="name"` |
| Email | `type="email"`, `required` |
| Phone No / WhatsApp | optional, `autocomplete="tel"` |
| Message | `required` textarea |

Plus a hidden honeypot (`#website`, positioned off-screen), a `.form-status` live region, the submit button (`contact.form.submit`) and the note "We usually reply within one business day.". `script.js` intercepts submit, validates through `form-core.js`, posts JSON to `SITE_CONFIG.formEndpoint` and renders success/error in `.form-status`.

---

## 6. Global chrome

### Utility strip (`.utility`)

- 32px tall, background `--ink`, orange 11px uppercase text.
- Left: "Guangdong, China · Global OEM / ODM" (`utility.text`).
- Right: `mailto:tomoliapparel@hotmail.com` with an inline SVG icon. The phone number was removed from the whole site (top bar and contact info); only WhatsApp remains as a phone channel.

### Header (`.site-header`)

- Sticky, translucent white (`rgba(255,255,255,.92)` + blur), 1px bottom border.
- Logo is an **image**: `images/logo/tomoli-logo.png` (alt "TOMOLI"). The text-logo rules (`.logo`) are legacy.
- `.nav` is 82px tall (64px below 680px).
- Centre: 4 links only — Home / Products / About / Contact. Inner pages hard-code `class="active"` on their own link; the home link has no `active`.
- Right: language `<select id="lang-select">` (7 options), `.btn-wa-outline` "WhatsApp", `.btn-start` "Start a Project" → `contact.html`. **The Contact page omits the Start a Project button** (no markup, not CSS).
- **Header CTAs are hidden on mobile** (≤680px): `.btn-wa-outline` and `.btn-start` trigger horizontal overflow (doc width 479px at a 390px viewport), so they are hidden; WhatsApp is reachable from the contact page and the CTA band; Start a Project lives in the CTA band. At ≤400px the logo (30px tall), MENU label and language select shrink so the header fits 320px.
- Mobile (≤680px): `.menu-toggle` hamburger with `aria-controls="nav-links"`, toggles `.nav-links.open` + `body.menu-open` (scroll lock), and swaps its own label between `menu_open` / `menu_close` via JS.

### Footer (`.footer`)

- Cream `#f3eee5`, ink text, 75px top / 25px bottom.
- 4-column grid: brand column (logo + 3 tagline paragraphs), Navigate (4 links), Categories (Children / Adult → `products.html#children` / `#adult`), Contact (email + Foshan location).
- Bottom row: copyright + "Privacy · Terms · Placeholder contact details".

Also present: `.skip-link` ("Skip to content") — the only `href="#main"` target.

---

## 7. WhatsApp

```js
const SITE_CONFIG = {
  whatsappNumber: '16047679938',     // international format, digits only
  whatsappMessage: "Hello\nCan we help you?"
};
```

- `initWhatsApp()` rewires **every** `[data-whatsapp]` element on DOM ready. Today: the header outline button (4 pages) and the CTA-band button (home only) — 5 instances total.
- URL is `https://wa.me/<number>` plus `?text=encodeURIComponent(message)`. **Never** use `URLSearchParams` here — it may encode spaces as `+` and mishandle newlines. `encodeURIComponent` yields `%0A` for `\n`.
- If `whatsappNumber` is empty the links fall back to `contact.html`.
- **No floating button.** The green WhatsApp circle was removed on 2026-12-10 (it overlapped content on small screens). WhatsApp stays reachable from the header and the CTA band.

---

## 8. Closing CTA band (`#start`, home only)

- `.section.cta-band` — light gradient `--paper` → `--blush`, between the dark "What we offer" section and the dark footer. It replaced the old social-newsroom block.
- `.cta-inner`: 2-column grid, copy left / buttons right, `align-items:end`.
- Copy keys: `cta.eyebrow`, `cta.title`, `cta.lead`. Buttons reuse `header.start_project` and `header.whatsapp`.

```html
<section class="section cta-band" id="start"><div class="container cta-inner reveal">
  <div>
    <p class="eyebrow" data-i18n="cta.eyebrow">Ready to start?</p>
    <h2 class="display section-title" data-i18n="cta.title">Send us your tech pack.</h2>
    <p class="lead" data-i18n="cta.lead">Tell us what you make — we will come back with a quote and a realistic timeline.</p>
  </div>
  <div class="cta-actions">
    <a class="btn btn-primary" href="contact.html" data-i18n="header.start_project">Start a Project</a>
    <a class="btn btn-outline" href="#" data-whatsapp data-i18n="header.whatsapp">WhatsApp</a>
  </div>
</div></section>
```

- 980px: single column, buttons left; 680px: buttons full width.

---

## 9. Internationalisation (i18n)

### Contract

Every user-facing string exists in two places that must stay in sync:

1. **Inline English default** — the text inside `<tag data-i18n="key">…</tag>`. This is what crawlers and pre-JS visitors see.
2. **Translations** — `const I18N` in `script.js`, seven blocks: `en, id, th, ru, ar, zh-TW, tl`. **91 keys per block** (637 entries today). Blocks must stay key-identical; a missing key silently falls back to whatever the HTML says.

### Runtime

- `applyLanguage(lang)` sets `<html lang>` and `<html dir="rtl">` for Arabic, updates `document.title` from `meta.title`, then replaces `[data-i18n]` via `innerHTML` (so translations may contain `<br>`), `[data-i18n-placeholder]`, and `[data-i18n-aria]`.
- Choice persists in `localStorage.lang`; unknown values fall back to `en`.
- `initLanguage()` runs first on DOMContentLoaded (the menu button label depends on it), then nav, reveals, gallery, map facade, forms, WhatsApp.
- `<select id="lang-select">` in all 4 headers lists the 7 languages in the order `en, id, th, ru, ar, zh-TW, tl`.
- **Not translated**: product captions, image `alt` text, map iframe title, and the `<title>` of inner pages at first paint (JS updates it).

### Key namespaces

`meta.*`, `skip.link`, `utility.text`, `nav.*`, `header.*`, `menu_open/menu_close`, `home.*`, `why.*`, `offer.*`, `cta.*`, `products.*`, `about.*`, `contact.*`, `map.*`, `footer.*`.

### Add or change a key

1. Add `data-i18n="section.key"` to the HTML and write the English text inline.
2. Add `'section.key': 'English text'` to the `en` block.
3. Add the translated value to **all six** other blocks.
4. Bump the cache version (§10), commit, push.

> Existing translations are machine-grade. A native speaker should review all seven blocks before launch.

### Add an eighth language

1. Append a full block to `I18N` with every key translated.
2. Add `<option value="<code>">Name</option>` to `#lang-select` in **all 4** HTML files, in the same position as the language table order.
3. If RTL, add the code to `RTL_LANGS` (`['ar']` today).
4. Bump the cache version, commit, push.

---

## 10. Cache busting

All four pages reference `styles.css?v=87` and `script.js?v=87` (2 refs per page). When CSS or JS actually changes, bump the number in **all four** files to the same value:

```bash
sed -i 's/?v=87/?v=88/g' index.html products.html about.html contact.html
```

HTML-only edits do not need a bump (the HTML itself is not versioned), but bumping is harmless.

---

## 11. Git

- Single branch `master`; remote is `https://github.com/Gg-002/Tomoli`.
- Commit style in history: `area: imperative summary` (e.g. `home: replace social newsroom with closing CTA band (#start)`).
- Local commits in this environment use author `Claude <claude@local>` — set locally with `git config user.name/user.email` if missing.
- After a meaningful change: `git add -A && git commit -m "…" && git push origin master`. If push fails with `could not read Username`, the sandbox has no credentials — the commit stays local until pushed from a machine that has them.

---

## 12. Responsive

Breakpoints: **980px** (tablet) and **680px** (phone); plus `prefers-reduced-motion`.

| Component | ≥981 | ≤980 | ≤680 |
|---|---|---|---|
| `.page-hero` | 2 columns, min 540px | same | 1 column, image 2:1 |
| `.product-grid` | 5 columns | 3 | 2 |
| `.feature-grid` | 4 columns | 2 (wide card spans 2) | 1 |
| `.thumb-grid` | 4 columns | 2 | 1 |
| `.about-stats` / `.contact-info` | 4 columns | 2 | 1 |
| `.nav` height | 82px | 82px | 64px |
| header CTAs (WhatsApp / Start a Project) | shown | shown | hidden (overflow fix) |
| `.cta-inner` | 2 columns | 1 column | buttons full width |

The header collapses into the hamburger drawer below 680px, and the hero image moves under the copy.

---

## 13. Media and assets

- **Two trees**: `images/` holds the source photos (PNG/JPG, ~126 MB); `images/opt/` holds the WebP files the HTML serves (135 files, ~6.9 MB). Reference `images/opt/` in markup.
- Sizes: product photos 600px wide, page heroes 1400px, everything else 900px; WebP quality 82 (Pillow). Regenerate when a source photo changes.
- `<img>` tags: `loading="lazy" decoding="async"` everywhere except page heroes (`loading="eager" fetchpriority="high"`).
- Video: the 1.5 GB 4K source stays out of git. The page plays `media/about-720.mp4` (720p30, CRF 28, faststart, ~26 MB); upload it to the server once. Poster: `images/opt/about/video-poster.webp`.
- Product photos are cut-outs on a plain background — the cards render them with `object-fit:contain` on `--paper`.
- `.gitignore` excludes `/*.mp4`, `media/`, `images/*.mp4`, `*.mov`, `*.psd`, `*.ai`, `*.zip`. The about video and the 1.5 GB source are therefore not in the repo.
- `scripts/` holds three one-off Python helpers (`copy_products.py`, `update_home.py`, `update_products.py`) written against Windows paths. They are historical, not part of the build — do not wire them into anything.

---

## 14. Pre-launch checklist

- [ ] **Contact form**: deploy the backend and point `SITE_CONFIG.formEndpoint` at it (server + PM2 + nginx `/api` proxy per `deploy/`); add consent logging if required.
- [ ] **Factory video**: upload `media/about-720.mp4` to the server (git-ignored) or remove `.about-video`.
- [ ] **Head metadata**: favicon, canonical URL, `og:image`, and `og:` tags on the three inner pages (only home has them).
- [ ] **Map**: confirm the facade, the Google query (`童服城E座`) and the Amap search (`佛山童服城`) resolve to the real address.
- [ ] **Claims**: verify 30+ years, 100,000+ m², 500+ workers, 100+ machines with the client before launch.
- [ ] **Legal**: privacy + terms pages.
- [ ] **Translations**: native-speaker review of all 7 blocks.
- [ ] **Audits**: accessibility, link check, mobile, performance (products page now serves 114 WebP photos, ~4.8 MB total).

---

## 15. Common tasks

### Add a product photo
1. Drop the original into `images/products/children/` or `images/products/adult/`.
2. Export a WebP into `images/opt/products/<category>/` at 600px wide, quality 82 (see §13).
3. Add a `<figure class="product-card">` block pointing at that file (snippet in §5.2).
4. Write the caption in English; the lightbox wiring is automatic.
5. Commit.

### Change visible copy
1. Edit the inline English text inside its `data-i18n` element.
2. Update the same key in **all 7** blocks of `script.js`.
3. Bump `?v=` (§10), commit, push.

### Change the WhatsApp number or message
1. Edit `SITE_CONFIG` in `script.js`.
2. Bump `?v=`, commit, push.

### Add a section to a page
1. Put it inside `<main>`; reuse `.section` / `.section.dark` and add `.reveal` for the fade.
2. Append new CSS at the end of `styles.css` (see §17).
3. Translate every new string in 7 blocks, bump `?v=`, commit.

### Rotate the closing CTA copy
Edit `cta.eyebrow` / `cta.title` / `cta.lead` in the HTML and in all 7 blocks; the button labels come from `header.start_project` / `header.whatsapp`.

### Run the inquiry backend locally
1. `cd server && npm install && npm start` (listens on `http://localhost:8787`).
2. Point `SITE_CONFIG.formEndpoint` at `http://localhost:8787/api/inquiry` while testing.
3. `npm test` runs the server suite (`node:test`).

### Verify locally
```bash
python3 -m http.server 8080
node --check script.js
curl -s http://127.0.0.1:8080/ | grep -c 'cta-band'
```

---

## 16. Known debt and inconsistencies

These are real mismatches between the code and the intended state — fix when touching the area:

1. **`script.js` header comment** (around line 22) still lists only 5 languages (en, id, th, ru, ar). `SUPPORTED_LANGS` correctly has 7.
2. **`initForms()`** tries to prefill `form.elements.category` from `?category=`, but no form has a category field — dead code.
3. **`initGallery()`** supports `.filter-btn` / `[data-category]` filtering, but no page ships those elements — only the lightbox part is live.
4. **Unused CSS**: `.hero-*` (an older hero layout, no page uses it), `.consent`, `.news-*` / `.gallery-*` / `.process` / `.customer-*` leftovers. (`.form-status` / `.field-error` are now used by the form.) Safe to delete in a dedicated cleanup, not opportunistically.
5. **`meta.desc.*` translations exist but are never applied** — `applyLanguage()` only updates `document.title`.
6. **`README.md` is stale**: it mentions `gallery.html` / `factories.html` (which do not exist), port 8000, and calls the site English-only.
7. **Removed floating WhatsApp**: the `.whatsapp-float` CSS rule and the `floating.whatsapp` i18n key are now unused — delete them in a cleanup.
8. **Unused i18n keys**: `contact.find.contact_label` and `contact.find.contact_value` remain in all 7 blocks after the phone number was removed. Delete them in a cleanup.
9. **`.reveal` animation is neutralised** by a later `.reveal{opacity:1;transform:none}` rule — content always shows; the class is cosmetic only.


---

## 17. House rules

- **Commit + push after meaningful changes**; never leave uncommitted work.
- **Bump the `?v=` number** in all 4 HTML files whenever `styles.css` or `script.js` changes.
- **Vanilla only**: no frameworks, no preprocessors, no build step, no new dependencies.
- **CSS**: append new rules at the end; do not refactor or reorder existing rules (the file relies on later rules overriding earlier ones). Use tokens (`--orange`, `--ink`, …) instead of raw hex.
- **i18n**: any new user-facing string needs all 7 language entries in the same commit.
- **Content**: never invent customers, capacity numbers, certificates or addresses. The current numbers are unverified claims (§14).
- **Mobile**: after touching the header, hero or any grid, read the 680px block and the 980px block.
- **Language of the repo**: English for code/comments/commits; the owner writes Chinese — answer in the user's language.