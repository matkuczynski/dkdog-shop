# DK DOG Shop — Requirements

**Version:** 1.0
**Status:** Draft (auto-mode approved)
**Date:** 2026-08-28
**Mode:** New Feature (full storefront into scaffolded Laravel codebase) · **Scope:** Deep

## Problem Frame

DK DOG (dkdog.pl) is a Polish producer of natural dog chews and treats, currently selling through a WordPress/WooCommerce site. A complete redesign exists as a Claude Design canvas (5 screens: Home, Sklep, Produkt, Koszyk, Kontakt) with a finished design system (warm-paper palette, Crimson Pro + Karla, engraved-caps brand language) and verbatim Polish copy. The design review is done and its corrections are agreed (WCAG contrast fixes, form states, topic routing, labeled addresses).

The problem: the designed screens are a facade with no commerce machinery behind them. The decision (recorded 2026-08-28) is a **full custom shop in Laravel** — catalog, cart, checkout, payments, orders, admin — replacing WooCommerce in one cutover. dkdog.pl keeps selling on Woo until the new site can take a real paid order end-to-end. Revenue continuity is the constraint that shapes everything: nothing cuts over until checkout works.

Stack (fixed, scaffolded): Laravel 12, Inertia v2, React 19 + TypeScript, Tailwind v4 (CSS-first tokens), shadcn/ui, Ziggy, PHPUnit 11, Vite 6, SSR entry available. Repo: `C:\CLAUDE\DKDOG`.

## Requirements

### Foundation & design system

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| R1 | Design tokens ported to Tailwind v4 `@theme` in `resources/css/app.css` as the single source of truth: full color set (cream/ink/6 product tones + semantic), `--font-display` Crimson Pro / `--font-sans` Karla, caps tracking (.22em/.12em), radii, card shadow, wave clip-path | Must Have | Values verbatim from design project `ds/tokens/*.css` |
| R2 | Brand fonts loaded via bunny.net (GDPR-friendly, kit convention) with `Georgia`/system fallbacks; `lang="pl"`; per-page `<title>` + meta description via Inertia `<Head>` | Must Have | Replace kit's Instrument Sans |
| R3 | Shared `ShopLayout` (persistent): promo topbar (USP line, "Darmowa dostawa od 149 zł"), sticky header (logo, nav: Sklep / Hit tygodnia / O nas / Kontakt, search, account, cart icon with live count badge), full footer (contact strip, Menu / Moje konto / Ważne linki columns, socials, © current year) | Must Have | Header/footer built once, not per page |
| R4 | WCAG 2.1 AA color corrections applied system-wide: primary CTA bg terra-600 `#A6593D` (cream text 4.9:1), ochre surfaces use ink-900 text (7.3:1), text <14px uses ink-500 minimum (5.5:1); visible `:focus-visible` styles on every interactive element | Must Have | From design review; canvas stays as-is, code is corrected |
| R5 | Responsive without horizontal scroll from 360px up; fluid grids/clamp per canvas approach | Must Have | |
| R6 | Mobile navigation: hamburger + slide-over menu below ~768px (canvas has no mobile nav — relies on wrapping; this is a design addition) | Must Have | Use kit Sheet component, brand-styled |

### Kontakt (first shippable slice)

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| R7 | Contact form: imię i nazwisko, adres e-mail, telefon (opcjonalnie), **temat** select (Pytanie o zamówienie / Pytanie o produkt / Współpraca B2B / Inne), wiadomość, required RODO consent checkbox with administrator clause + privacy-policy link; honeypot field; throttle 5/min/IP | Must Have | Sentence-case Polish labels ("Imię i nazwisko", "Adres e-mail") |
| R8 | Form states designed and wired: inline field errors (danger tokens), sending state on submit button, success confirmation panel, server-failure message | Must Have | Laravel validation ↔ Inertia `useForm` |
| R9 | Submissions persisted to `contact_messages` and emailed — temat routes: Zamówienie/Produkt → sklep@dkdog.pl, Współpraca/Inne → biuro@dkdog.pl | Must Have | Log mailer in dev; SMTP in prod (Q2) |
| R10 | Contact info block with **labeled** addresses: "Biuro / korespondencja" (Osiedle Avia 3/88, Kraków) and "Sprzedaż stacjonarna" (ul. A 16 2, Węgrzce + hours); `tel:`/`mailto:` links; static map image linking out to Google Maps (no iframe → no consent dependency) | Must Have | |
| R11 | Współpraca section (B2B bullets as real `<ul>`) + ŁAPKalendarz card (ochre, ink-900 text, wave clip) with CTA → DK DOG Facebook | Should Have | Events page deliberately out of scope |

### Catalog

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| R12 | Product model: name, slug, price, promo price, category (segment Pies/Kot/Koń/Człowiek → subcategory Gryzaki/Przysmaki/Karma sucha/Karma mokra/Suplementy/Akcesoria), tone (design token band), badge (HIT/promo), description sections (opis, skład, skład analityczny, sposób karmienia, przechowywanie), images, stock qty, active flag. **No variant system** — each size (100g/200g/500g) is its own product, matching current Woo data | Must Have | Sizes-as-products is a deliberate simplification |
| R13 | One-time idempotent import of the live WooCommerce catalog (products, prices, promo prices, categories, images) via WP REST API or CSV export; re-runnable command | Must Have | Access to Woo export is Q4 |
| R14 | Sklep page per canvas: segment + category filter tags, product grid (tone band cards, promo strikethrough), pagination, designed empty state | Must Have | |
| R15 | Produkt page per canvas: breadcrumb, image gallery, price with promo, qty stepper, add to cart, spec sections, similar products (same subcategory) | Must Have | |
| R16 | "Hit tygodnia" flag surfaced on Home section + nav anchor | Should Have | |

### Cart & checkout

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| R17 | Guest session cart: add/update/remove with stock-qty guard; live badge count in header on every page; cart merges into account on login | Must Have (merge: Should) | |
| R18 | Koszyk page per canvas: line items with qty stepper and remove, PODSUMOWANIE summary card, free-shipping progress toward 149 zł, shipping method selection (Kurier 14,90 zł / Paczkomat InPost 11,90 zł / free ≥149 zł), promo code input | Must Have | Prices per design/build notes |
| R19 | Promo codes: fixed or percent, min-order, expiry, usage limit | Should Have | |
| R20 | Checkout: guest (email) or logged-in; delivery address; InPost Paczkomat point picker (geowidget) when Paczkomat selected; optional company NIP field; order review; regulamin acceptance checkbox | Must Have | |
| R21 | Payments via **Przelewy24** (BLIK, karty, przelewy): payment init, return URL, verified + idempotent webhook, order statuses `pending → paid → processing → shipped → completed` plus `failed` / `cancelled` | Must Have | Provider decision recorded below; sandbox creds Q1 |
| R22 | Stock decremented at order placement; automatically restored if payment not completed within 60 min or fails | Must Have | |
| R23 | Transactional email: on-brand order confirmation to customer + new-order notification to sklep@ | Must Have | |

### Admin, content, quality

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| R24 | Filament admin panel: products (with image upload), categories, orders (view + status transitions), contact messages, promo codes; simple dashboard (recent orders) | Must Have (dashboard: Should) | |
| R25 | Home page per canvas: hero + segment kafle (Pies/Kot/Koń/Człowiek), Psie Bestsellery, HIT TYGODNIA, O nas, Dlaczego my, wave bands — copy verbatim from `copy-dkdog.md` | Must Have | |
| R26 | Legal pages: Regulamin, Polityka prywatności, Polityka zwrotów, Reklamacje, Dostawa i płatność — static content pages; text sourced from current site/client, never invented | Must Have (content: Q3) | |
| R27 | SEO: Inertia SSR enabled for public pages, per-page meta, `sitemap.xml`, `robots.txt`, canonical URLs, OG tags; schema.org Product + Organization | Must (schema.org: Should) | |
| R28 | Customer accounts via kit auth (Moje konto, order history); guest checkout never blocked by auth | Should Have | |
| R29 | Analytics with consent (Plausible or GA4 + cookie banner) | Nice to Have | |
| R30 | Designed error/empty states: empty cart, empty category, 404, payment-failed page with retry | Must Have | |
| R31 | Performance: responsive image conversions, lazy loading, Lighthouse ≥90 (performance & SEO) on Home/Sklep/Produkt | Should Have | |
| R32 | E2E coverage (Playwright): browse → add to cart → checkout with P24 sandbox → order in admin; contact form submit; plus PHPUnit feature tests per backend unit | Must Have | |

## Success Criteria

1. A real order is placed and **paid end-to-end in P24 sandbox** on staging, appears in Filament with correct totals/shipping, and triggers the confirmation email.
2. The full live WooCommerce catalog is imported and browsable (spot-check 10 products for price/image/category parity).
3. Contact form delivers to the right inbox per temat and persists to DB; validation and success states behave per design.
4. Key screens pass WCAG AA contrast (automated axe scan: 0 contrast violations) and keyboard navigation.
5. Lighthouse ≥90 performance & SEO on Home, Sklep, Produkt (production build, SSR on).
6. Cutover checklist complete: 301 map from Woo URLs, sitemap submitted, legal pages live, e-mail deliverability verified.

## Scope Boundaries

**In scope:** everything in R1–R32; WooCommerce catalog import; cutover checklist.

**Out of scope (deliberate, recorded):** blog ("Wybieraj świadomie" — nav link hidden until it exists); ŁAPKalendarz events system (CTA → Facebook); multi-language/multi-currency; product reviews; wishlist; newsletter automation; invoicing integration (NIP captured, invoices manual); InPost ShipX label automation (labels via InPost Manager initially); loyalty programs.

## Key Decisions

| Decision | Chosen | Rationale | Alternatives Considered |
|----------|--------|-----------|------------------------|
| Commerce strategy | Full custom shop, single cutover | User decision 2026-08-28; owns the stack, leaves WP entirely | Phased custom (recommended by AI), headless Woo, frontend-only |
| Payments | Przelewy24 | Domestic PL standard; first-class BLIK (dominant PL method); one integration covers karty/przelewy | PayU (comparable, chose P24 for docs/ecosystem), Stripe (weaker domestic method coverage/fees) |
| Product variants | None — each size is a product | Matches actual Woo data (Żwacz 200g vs 500g are separate SKUs); removes an entire abstraction layer | Variant/option system (YAGNI) |
| Admin | Filament v5 (current stable, Aug 2026) | Fastest credible PL-shop admin; webcrew has a Filament specialist; avoids hand-rolled CRUD | Laravel Nova (paid), custom Inertia admin (weeks of work), Filament v4 (fallback if plugin gap) |
| Cart storage | Session cart (DB-backed), merge on login | Guest checkout is the PL norm; simplest correct model | Cookie-only (fragile), account-required (kills conversion) |
| Images | spatie/laravel-medialibrary + conversions | Boring standard, Filament integration exists, srcset conversions built in | Hand-rolled storage (reinvents conversions) |
| Fonts | bunny.net (Crimson Pro, Karla) | Kit convention, EU-hosted (no Google Fonts consent question) | Google Fonts CDN, self-host (later optimization) |
| Rendering | SSR on for public pages | Shop SEO is revenue-relevant; kit ships the SSR entry | CSR-only (weaker SEO) |
| DB | SQLite dev / MySQL prod | Kit default dev; MySQL on any PL hosting | Postgres (fine too; MySQL more common on PL hosts) |
| Tests | PHPUnit 11 + Playwright E2E | Kit ships PHPUnit (not Pest) — follow the codebase | Pest (would diverge from scaffold) |
| Design fixes | Applied in code, canvas untouched for now | Code is the product; canvas sync is a follow-up task | Fix canvas first (blocks build) |

## Outstanding Questions

| # | Question | Impact if Wrong | Owner |
|---|----------|-----------------|-------|
| Q1 | Przelewy24 merchant account + sandbox credentials | Checkout unit blocks at integration testing; everything else proceeds | Client |
| Q2 | Production mail transport (hosting SMTP? Resend?) + SPF/DKIM for dkdog.pl | Order/contact mail lands in spam or nowhere | Client |
| Q3 | Legal texts (regulamin, polityka, zwroty) — copy from current site or lawyer-reviewed updates? | Cutover with stale/invalid consumer-law text | Client |
| Q4 | WooCommerce admin access (or product CSV export) for the import | Catalog import falls back to manual entry | Client |
| Q5 | Production hosting target (shared PL host? VPS/Forge?) | Deploy unit assumptions (queue worker, SSR node process) may not fit | Client |
| Q6 | Cutover window + who flips DNS | Coordination only | Client |
| Q7 | InPost Geowidget v5 production token (generated in InPost Manager) | Paczkomat point picker can't render in production; sandbox token covers dev | Client |
