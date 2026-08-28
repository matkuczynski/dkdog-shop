# DK DOG Shop — Implementation Plan

**Version:** 1.0 · **Date:** 2026-08-28 · **Requirements:** `dkdog-shop-requirements.md` (R1–R32)
**Stack:** Laravel 12 · Inertia v2 · React 19 + TS · Tailwind v4 · shadcn/ui · Ziggy · PHPUnit 11 · Filament · spatie/laravel-medialibrary · Przelewy24

## Architecture (1 page)

**Request flow:** Browser → Laravel routes (Polish URLs) → Controllers → Inertia::render(English page components) → React pages inside persistent `ShopLayout`. Shared Inertia props (`HandleInertiaRequests`): cart count, flash, auth. SSR enabled for public pages.

**Domain:**
- `Category` (2 levels: segment Pies/Kot/Koń/Człowiek → subcategory) ←→ `Product` (no variants; size = own product; tone/badge for design bands; media via medialibrary collections `gallery` with conversions `thumb`/`card`/`zoom`).
- `Cart`/`CartItem` — DB rows keyed by session id, adopted by `user_id` on login. `CartService` is the only writer.
- `Order`/`OrderItem` — snapshot of prices at purchase; `OrderStatus` enum: `pending → paid → processing → shipped → completed`, terminal `failed`/`cancelled`. `PlaceOrder` action: validates stock → decrements → creates order → clears cart. `ReleaseUnpaidOrderStock` job restores stock after 60 min unpaid.
- `PromoCode` — fixed/percent, min order, expiry, usage limit; applied to cart, snapshotted on order.
- `ContactMessage` — stored + mailed (temat → sklep@ or biuro@).

**Integrations:** Przelewy24 (init transaction server-side → redirect; return URL renders status; **webhook is the source of truth**, verified + idempotent). InPost geowidget (frontend point picker; `paczkomat_code` stored on order; labels manual in InPost Manager — out of scope). Mail: log (dev) / SMTP (prod, Q2).

**Routes (Polish URLs → English pages):** `/` home · `/sklep[/{segment?}]` shop · `/produkt/{product:slug}` product · `/koszyk` cart · `/zamowienie` checkout · `/zamowienie/{order}/platnosc` pay-redirect · `/zamowienie/{order}/dziekujemy` success · `/zamowienie/{order}/blad` failed · `/kontakt` contact · `/p24/webhook` (POST, CSRF-exempt) · legal: `/regulamin`, `/polityka-prywatnosci`, `/zwroty`, `/reklamacje`, `/dostawa-i-platnosc`.

**Build stages (internal shipping, in order):** A: U1–U4 (foundation + Kontakt, deployable) → B: U5–U8 (catalog browsable) → C: U9–U15 (money path) → D: U16–U18 (home, admin, content/SEO) → E: U19 (QA + cutover). Stage C is the only stage gated on client input (P24 sandbox, Q1).

---

## Units

### Unit 1: Design-system foundation

**Goal:** Tailwind v4 tokens + fonts + document shell carry the DK DOG design language for every subsequent unit.
**Requirements trace:** R1, R2, R4
**Dependencies:** none
**Files:**
- `resources/css/app.css` — replace kit theme: `@theme` with full DK DOG palette (cream/ink/rose/slate/sage/powder/terra/ochre + semantic aliases incl. `--color-accent: terra-600` per R4), font vars, tracking, radius, card shadow; base styles (body bg cream-50, selection, focus-visible ring)
- `resources/views/app.blade.php` — bunny.net Crimson Pro + Karla, `lang` stays dynamic (app locale → `pl`), remove Instrument Sans
- `config/app.php` / `.env` — `APP_NAME="DK DOG"`, `APP_LOCALE=pl`, `APP_FAKER_LOCALE=pl_PL`
**Approach:** Token names mirror the design project (`ds/tokens/*.css`) so canvas ↔ code stays diffable; utilities like `bg-cream-50 text-ink-700 font-display tracking-caps` become available everywhere. Do not restyle kit auth/dashboard pages (they keep working on kit tokens via shadcn CSS vars — leave those vars intact).
**Patterns:** Tailwind v4 CSS-first `@theme`; kit's existing `app.css` structure.
**Test scenarios:**
- [ ] Happy: `npm run build` compiles; a probe page renders Crimson Pro/Karla with cream bg
- [ ] Contrast: token pairs used for CTA/small text pass 4.5:1 (axe or manual ratio check)
- [ ] Regression: kit login page still renders (shadcn vars untouched)
**Verification:** build passes; probe screenshot shows brand tokens.
**Planning-time unknowns:** none.

### Unit 2: ShopLayout + navigation shell

**Goal:** Persistent brand chrome — topbar, sticky header with nav + cart badge, footer, mobile menu — wrapping all public pages.
**Requirements trace:** R3, R5, R6 (+R2 per-page Head pattern)
**Dependencies:** U1
**Files:**
- `resources/js/layouts/shop-layout.tsx` — persistent layout (topbar/header/footer, flash region, `<Head>` defaults)
- `resources/js/components/shop/top-bar.tsx`, `site-header.tsx`, `site-footer.tsx`, `mobile-nav.tsx` (Sheet-based)
- `resources/js/pages/home.tsx` — placeholder hero only (replaced in U16); delete `welcome.tsx`
- `routes/web.php` — `/` → home, named Polish routes scaffold
- `resources/js/types/index.ts` — `SharedData` extended with `cartCount`
**Approach:** Header per canvas (sticky, 74px, caps nav, active underline, 42px icon buttons, badge reads shared `cartCount`, 0 hidden). Footer: contact strip, 3 link columns, socials, `© {currentYear}` (fix from review). Mobile <768px: hamburger → Sheet with nav + contact links. Icons: lucide-react (canvas SVGs are lucide paths already).
**Patterns:** kit persistent-layout assignment (`Page.layout = ...`); Ziggy `route()` for hrefs; shadcn Sheet restyled with brand tokens.
**Test scenarios:**
- [ ] Happy: layout renders on home with all nav links routing
- [ ] Empty: cartCount 0 → badge hidden; >99 → "99+"
- [ ] Responsive: 360px — no horizontal scroll, hamburger appears, Sheet opens/closes, focus trapped
- [ ] A11y: skip-link, focus-visible on all header controls, `aria-current` on active nav
**Verification:** Playwright screenshots at 360/768/1280 match canvas structure; axe: 0 violations on layout.
**Planning-time unknowns:** none.

### Unit 3: Kontakt page — frontend

**Goal:** The corrected contact page UI with full form states.
**Requirements trace:** R7, R8 (UI), R10, R11, R4, R5
**Dependencies:** U2
**Files:**
- `resources/js/pages/contact.tsx` — page: header block, form card, info column, Współpraca section, ŁAPKalendarz card
- `resources/js/components/shop/contact-form.tsx` — `useForm` fields incl. temat Select, consent Checkbox, honeypot (visually-hidden input), inline errors, sending/success states
- `resources/js/components/shop/field.tsx` — label+input+error primitive (reused by checkout later)
- `public/images/map-wegrzce.png` — static map placeholder slot (client asset; link to Google Maps)
**Approach:** Apply every review correction: sentence-case labels, e-mail before phone, "(opcjonalnie)" on phone, required marks, temat select (4 options), RODO clause under consent, terra-600 submit `<button type="submit">` with processing state, success panel replaces form (with "wyślij kolejną" reset), addresses labeled Biuro/Sprzedaż stacjonarna, map links out, ŁAPKalendarz card ochre bg + ink-900 text + CTA → facebook.com/DKDOGPL, real `<ul>` bullets, `<h2>` on form card ("Napisz do nas").
**Patterns:** skill `form-useform-basic`/`form-validation-errors`/`form-processing-state`; shadcn Select/Checkbox brand-styled.
**Test scenarios:**
- [ ] Happy: valid submit → success panel
- [ ] Error: server validation errors render inline at the right fields; focus moves to first error
- [ ] Empty: untouched submit shows required errors, phone stays optional
- [ ] Edge: double-click submit disabled while processing; success → reset works
- [ ] Throttled: 429 → friendly message near submit ("Za dużo prób — spróbuj ponownie za chwilę")
**Verification:** Playwright: error + success flows pass; axe: 0 violations; screenshots ≈ canvas (with agreed corrections).
**Planning-time unknowns:** map image is a client asset — placeholder until provided (Deferred).

### Unit 4: Kontakt — backend

**Goal:** Validated, throttled, stored, routed-by-temat contact submissions.
**Requirements trace:** R7 (server), R8 (server), R9
**Dependencies:** U3 (form field names)
**Files:**
- `database/migrations/xxxx_create_contact_messages_table.php`; `app/Models/ContactMessage.php`
- `app/Http/Requests/StoreContactMessageRequest.php` — rules + honeypot (`filled('website')` → reject silently)
- `app/Http/Controllers/ContactController.php` — `show` / `store` (redirect back with flash)
- `app/Mail/ContactMessageReceived.php` + `resources/views/mail/contact-message.blade.php`
- `config/shop.php` — contact recipients map temat→address
- `tests/Feature/ContactTest.php`
**Approach:** `throttle:5,1` on POST; temat enum (`order|product|b2b|other`) → sklep@/biuro@ per config; mail queued (`ShouldQueue`, kit dev loop runs `queue:listen`); DB row saved before mail so a mail failure never loses the lead.
**Patterns:** FormRequest validation; named routes; Inertia redirect-back with flash (skill `shared-flash-messages`).
**Test scenarios:**
- [ ] Happy: valid POST → row created, mail queued to sklep@ for temat=order, biuro@ for temat=b2b
- [ ] Error: invalid email/missing consent → redirect back with field errors in the Inertia errors bag; nothing persisted
- [ ] Honeypot: filled hidden field → 200-style redirect, nothing persisted, no mail
- [ ] Edge: 6th request in a minute → 429
**Verification:** `php artisan test --filter=ContactTest` green; manual submit in dev shows row + logged mail.
**Planning-time unknowns:** prod SMTP (Q2) — Deferred (config-only).

### Unit 5: Catalog schema, models, seeders

**Goal:** The product/category domain everything else reads.
**Requirements trace:** R12
**Dependencies:** U1 (composer deps ok anytime)
**Files:**
- `database/migrations/xxxx_create_categories_table.php` (self-referencing parent, slug, segment ordering)
- `database/migrations/xxxx_create_products_table.php` (name, slug, category_id, price/promo_price in **grosze integers**, tone enum, badge nullable, description longtext sections as JSON `{opis, sklad, sklad_analityczny, karmienie, przechowywanie}`, stock, is_active, is_hit)
- `app/Models/Category.php`, `app/Models/Product.php` (medialibrary `InteractsWithMedia`, conversions thumb 300 / card 600 / zoom 1280; `scopeActive`, `scopeHit`; accessor `formatted_price` "40,00 zł")
- `database/factories/ProductFactory.php`, `CategoryFactory.php`
- `database/seeders/CategorySeeder.php` (fixed tree from copy doc), `DemoProductSeeder.php` (the 15 real products/prices from `copy-dkdog.md` for dev)
**Approach:** Money as integer grosze end-to-end (format only at the edge). Tone is driven by **meat type** per the actual canvas card colors (`Tone::forMeat()`: wołowina/wieprzowina rose, jagnięcina/koza slate, królik/dziczyzna sage, ryba powder, wielbłąd/konina terra, drób/kaczka ochre); subcategory map is only the fallback for meatless products. (Supersedes the build-notes' subcategory-based tone guess.) Install `spatie/laravel-medialibrary` here.
**Patterns:** kit migration style; enum casts; factories for every model (webcrew/database norms).
**Test scenarios:**
- [ ] Happy: factory product with media renders conversions
- [ ] Empty: product without promo_price → no strike price in accessor
- [ ] Edge: slug uniqueness enforced; inactive products excluded by scope
- [ ] Money: 4000 grosze → "40,00 zł" (locale format)
**Verification:** migrate fresh + seed green; tinker spot-checks.
**Planning-time unknowns:** none.

### Unit 6: WooCommerce import

**Goal:** Real catalog in one idempotent command.
**Requirements trace:** R13
**Dependencies:** U5
**Files:**
- `app/Console/Commands/ImportWooCatalog.php` — `shop:import-woo {--source=api|csv} {--dry-run}`
- `app/Services/Import/WooClient.php` (REST: `/wp-json/wc/v3/products` paginated, key/secret from env) + `WooProductMapper.php` (Woo → Product + category mapping + image download to medialibrary)
- `tests/Feature/ImportWooCatalogTest.php` (fixture JSON, no network)
**Approach:** Upsert by `woo_id` (add column in U5 migration), map Woo categories → our fixed tree by slug table, download largest image, `--dry-run` prints diff. Falls back to WooCommerce CSV export parsing if API keys unavailable (Q4).
**Patterns:** Laravel HTTP client with retry; command signature conventions.
**Test scenarios:**
- [ ] Happy: fixture of 3 products → 3 rows with prices in grosze, categories mapped, images attached
- [ ] Idempotent: run twice → no duplicates, updates applied
- [ ] Error: unreachable API → clear failure message, exit 1, nothing half-written (transaction per product)
- [ ] Edge: product with sale price → promo_price set; uncategorized → flagged in report; local products missing from source → reported as orphans, never auto-deleted
**Verification:** dry-run against live API lists expected counts (needs Q4); test suite green without network.
**Planning-time unknowns:** Woo credentials (Q4) — Resolve Before running against prod; command ships regardless.

### Unit 7: Sklep page

**Goal:** Browsable, filterable catalog per canvas.
**Requirements trace:** R14, R30
**Dependencies:** U2, U5
**Files:**
- `app/Http/Controllers/ShopController.php` — index (filters: segment, category, sort; paginated 24)
- `resources/js/pages/shop.tsx` — filter tag rows, grid, pagination, empty state
- `resources/js/components/shop/product-card.tsx` — tone band w/ wave clip, badge, promo strike, hover, "Do koszyka" quick-add (wired in U9; renders link-to-product until then)
- `resources/js/lib/money.ts` — grosze → "40,00 zł" formatter (the single TS mirror of the PHP accessor)
- `tests/Feature/ShopPageTest.php`
**Approach:** Filters as query params (shareable URLs, `preserveState` partial reloads — skill `nav-partial-reloads`); eager-load media; card is the single product-card used by Sklep/Home/similar.
**Patterns:** paginator props typed per skill `page-props-typing`.
**Test scenarios:**
- [ ] Happy: default grid paginates, filter by Gryzaki narrows
- [ ] Empty: filter with no matches → designed empty state (not blank)
- [ ] Edge: unknown category slug → 404; page beyond range → last page
- [ ] Perf: no N+1 (assert query count)
**Verification:** Playwright filter flow; screenshots vs canvas.
**Planning-time unknowns:** sort options minimal (default/price) — Deferred (trivial).

### Unit 8: Produkt page

**Goal:** Product detail per canvas, ready for add-to-cart.
**Requirements trace:** R15
**Dependencies:** U7
**Files:**
- `app/Http/Controllers/ProductController.php` — show (slug binding, similar = same subcategory, 4)
- `resources/js/pages/product.tsx` — breadcrumb, gallery (main + thumbs), price block, qty stepper, add-to-cart, spec sections (Skład, Skład analityczny table, Sposób karmienia, Przechowywanie), similar grid
- `resources/js/components/shop/qty-stepper.tsx` (pill stepper per build notes; reused in Koszyk)
- `tests/Feature/ProductPageTest.php`
**Approach:** Add-to-cart posts to U9 endpoint (button disabled with "Brak w magazynie" when stock 0); description sections from JSON columns; gallery keyboard-navigable.
**Patterns:** route-model binding by slug; `<Head>` title "«name» — DK DOG".
**Test scenarios:**
- [ ] Happy: renders all sections + similar products
- [ ] Empty: no similar → section hidden; single image → no thumb row
- [ ] Error: inactive/unknown slug → 404
- [ ] Edge: stock 0 → CTA disabled state per design
- [ ] Feedback: add to cart → "Dodano do koszyka" flash + header badge increments without full reload
**Verification:** Playwright: gallery + stepper interactions; axe clean.
**Planning-time unknowns:** none.

### Unit 9: Cart backend

**Goal:** One correct cart write-path with live header count.
**Requirements trace:** R17
**Dependencies:** U5
**Files:**
- `database/migrations/xxxx_create_carts_table.php` (carts: session_id/user_id nullable, promo_code_id nullable; cart_items: cart_id, product_id, qty — one migration, two tables)
- `app/Models/Cart.php`, `app/Models/CartItem.php`
- `app/Services/Cart/CartService.php` — current(), add, updateQty, remove, totals (items, shipping preview, promo), merge-on-login listener
- `app/Http/Controllers/CartController.php` — store/update/destroy (Inertia redirects)
- `app/Http/Middleware/HandleInertiaRequests.php` — share `cartCount`
- `tests/Feature/CartTest.php`, `tests/Unit/CartServiceTest.php`
**Approach:** Cart row referenced by a session-**stored** `cart_id` (survives session-id regeneration at login/logout — never key by session id), `user_id` adopted on auth. Qty clamped to stock (flash message when clamped); totals computed server-side only; free-shipping threshold + method prices from `config/shop.php` (14,90 / 11,90 / free ≥ 149 zł); login event merges session cart into user cart (sum, clamp). Lines whose product went inactive/deleted are dropped at read time with a notice.
**Patterns:** service as single writer; Ziggy-named endpoints; flash via shared props.
**Test scenarios:**
- [ ] Happy: add → count shared prop increments; update/remove correct
- [ ] Edge: add beyond stock → clamped + message; qty 0 → row removed
- [ ] Merge: guest cart + login → merged, no dupes, clamped
- [ ] Empty: totals on empty cart → zeros, shipping null
- [ ] Stale: product deactivated/deleted while in cart → line dropped, notice shown, totals correct
**Verification:** tests green; badge updates in browser after add.
**Planning-time unknowns:** none.

### Unit 10: Koszyk page

**Goal:** Cart page per canvas with summary + shipping choice.
**Requirements trace:** R18, R30
**Dependencies:** U9
**Files:**
- `resources/js/pages/cart.tsx` — line items (image, name, unit/total price, stepper, remove), PODSUMOWANIE aside, shipping method radio (Kurier/Paczkomat/free), free-shipping progress bar to 149 zł, promo input, "Do kasy" CTA
- `app/Http/Controllers/CartController.php` — `show` with full cart payload (+ chosen shipping in session)
- `tests/Feature/CartPageTest.php`
**Approach:** Shipping selection persisted in session (carried into checkout); totals always from server; progress bar = brand success token; empty state → "Twój koszyk jest pusty" + CTA to Sklep.
**Patterns:** partial reloads on qty change (`only: ['cart']`).
**Test scenarios:**
- [ ] Happy: totals + free-shipping hint at ≥149 zł (shipping row becomes 0)
- [ ] Empty: designed empty state
- [ ] Edge: qty change to over-stock → clamps with message; removing last item → empty state without reload artifacts
**Verification:** Playwright cart flow; totals cross-checked against CartService tests.
**Planning-time unknowns:** none.

### Unit 11: Promo codes

**Goal:** Apply/remove discount codes safely.
**Requirements trace:** R19
**Dependencies:** U9, U10
**Files:**
- `database/migrations/xxxx_create_promo_codes_table.php`; `app/Models/PromoCode.php` (`isUsableFor(Cart)` — active, not expired, under usage limit, min order met)
- `app/Http/Controllers/PromoCodeController.php` — store (apply) / destroy (remove)
- `app/Services/Cart/CartService.php` — discount math (percent floors to grosz; never below 0; shipping excluded from discount base)
- `tests/Feature/PromoCodeTest.php`
**Approach:** Code stored on cart; re-validated at PlaceOrder (usage incremented inside the order transaction, not at apply time).
**Patterns:** validation errors surface inline at the promo field.
**Test scenarios:**
- [ ] Happy: percent + fixed codes change totals correctly
- [ ] Error: expired/exhausted/min-not-met → specific Polish error messages
- [ ] Edge: fixed code > subtotal → total floors at 0 (not negative); code usable at apply but exhausted at order time → order rejected with message
**Verification:** tests green; UI shows discount row in PODSUMOWANIE.
**Planning-time unknowns:** none.

### Unit 12: Orders domain + PlaceOrder

**Goal:** Correct order creation with stock safety — the money path's core.
**Requirements trace:** R20 (server), R22
**Dependencies:** U9 (U11 optional)
**Files:**
- `database/migrations/xxxx_create_orders_table.php` (orders + order_items; snapshot prices/names; customer fields incl. optional NIP, paczkomat_code nullable; shipping method+cost; promo snapshot; status enum; `p24_token`/`p24_order_id` nullable)
- `app/Models/Order.php`, `app/Models/OrderItem.php`, `app/Enums/OrderStatus.php`
- `app/Actions/PlaceOrder.php` — DB transaction: lock products, validate stock, decrement, snapshot cart→order, increment promo usage, clear cart, dispatch delayed `ReleaseUnpaidOrderStock`
- `app/Jobs/ReleaseUnpaidOrderStock.php` — after 60 min: if still `pending` → restore stock, mark `cancelled`
- `tests/Feature/PlaceOrderTest.php`, `tests/Unit/ReleaseUnpaidOrderStockTest.php`
**Approach:** `lockForUpdate` on products inside the transaction (two buyers, last unit → one clean failure with message, no oversell); order number format `DK-{YYYY}{6digits}`.
**Patterns:** action class + enum casts; queued delayed job (kit queue runs in dev loop).
**Test scenarios:**
- [ ] Happy: cart → order with snapshots, stock decremented, cart cleared
- [ ] Race: concurrent placement of last unit → exactly one succeeds
- [ ] Release: unpaid after delay → stock restored, status cancelled; paid order untouched by job
- [ ] Edge: promo exhausted between apply and place → rejected, stock unchanged
**Verification:** tests green including race simulation.
**Planning-time unknowns:** none.

### Unit 13: Checkout frontend

**Goal:** Checkout page per design language (screen not in canvas — composed from its patterns).
**Requirements trace:** R20
**Dependencies:** U10, U12
**Files:**
- `app/Http/Controllers/CheckoutController.php` — `show` (guarded: non-empty cart), `store` (validate → PlaceOrder → redirect to payment)
- `app/Http/Requests/StoreOrderRequest.php` — customer/address rules, paczkomat_code required-if method=paczkomat, regulamin accepted, optional NIP (format-validated)
- `resources/js/pages/checkout.tsx` — contact + address fields (reuse `field.tsx`), shipping method (preselected from cart), InPost geowidget mount when Paczkomat, order summary aside, consent, submit
- `resources/js/components/shop/inpost-geowidget.tsx` — script loader + point-selected callback → hidden field
- `tests/Feature/CheckoutTest.php`
**Approach:** One-page checkout (PL norm); autocomplete attributes on all fields; guest email doubles as account link-up later. This is a **new screen** — visual QA in Phase 5 design review is mandatory since no canvas exists.
**Patterns:** `useForm` nested data; server-side money only.
**Test scenarios:**
- [ ] Happy: valid guest checkout → order created → redirected to payment
- [ ] Error: missing paczkomat point with Paczkomat method → inline error at widget
- [ ] Empty: visiting checkout with empty cart → redirect to Koszyk
- [ ] Edge: stock vanished between cart and submit → back to Koszyk with clear message, cart adjusted
**Verification:** Playwright checkout form flow (payment mocked); axe clean.
**Planning-time unknowns:** resolved (Phase 6): Geowidget v5 = official stylesheet + deferred script from geowidget.inpost.pl, `<inpost-geowidget token language='pl' config='parcelcollect'>` custom element, selection via `onpointselect` event (listener cleaned up on unmount); requires client Geowidget token (Q7) — sandbox token for dev.

### Unit 14: Przelewy24 integration

**Goal:** Real payments with a webhook as the source of truth.
**Requirements trace:** R21, R30
**Dependencies:** U12, U13
**Files:**
- `app/Services/Payments/Przelewy24Client.php` — thin wrapper around `mnastalski/przelewy24-laravel` (register / webhook signature / verify); swappable for a hand-rolled REST client if the package fights us
- `app/Http/Controllers/PaymentController.php` — `redirect` (init+send to P24), `return` (thank-you/failed by current status), `webhook` (POST, verify sig, idempotent transition pending→paid, then verify-confirm to P24)
- `config/services.php` + `.env.example` — P24 merchant/pos/CRC/api key, sandbox flag
- `routes/web.php` + `bootstrap/app.php` — webhook route, CSRF exemption via `validateCsrfTokens(except:)`
- `resources/js/pages/checkout-success.tsx`, `checkout-failed.tsx` (retry CTA re-inits payment)
- `app/Mail` hook: on pending→paid dispatch confirmation (U15)
- `tests/Feature/PaymentWebhookTest.php`
**Approach:** Return URL never trusts query params — reads order status (webhook may lag: success page shows "przetwarzamy płatność" state when still pending). Webhook: signature check, amount/currency match, replay-safe (already-paid → 200 no-op). Failed/abandoned stays `pending` until release job cancels. P24 registration failure before redirect → order stays `pending`, user lands on failed page with retry (release job still guards). Unknown-order/unknown-session webhook → 400 + log. Anomalies (bad signature, amount mismatch, paid-after-cancel) also notify the admin mailbox — zero silent failures.
**Patterns:** config-driven sandbox/production; all transitions logged.
**Test scenarios:**
- [ ] Happy: valid webhook → paid, stock stays, confirmation queued
- [ ] Replay: duplicate webhook → no double transition/mail
- [ ] Tamper: bad signature / wrong amount → 400, status unchanged
- [ ] Edge: webhook after auto-cancel → flagged for manual review (status `failed` + admin notification), not silently paid
- [ ] Init failure: P24 register call fails → failed page with retry, order still `pending`
- [ ] Unit: webhook signature calculation matches P24 documented test vectors
**Verification:** webhook tests green; sandbox payment end-to-end once Q1 creds exist.
**Planning-time unknowns:** resolved (Phase 6): package = `mnastalski/przelewy24-laravel` behind our wrapper; sandbox creds (Q1) — Resolve Before integration test, not before coding.

### Unit 15: Transactional emails

**Goal:** On-brand order mail that survives real clients.
**Requirements trace:** R23
**Dependencies:** U12 (U14 trigger)
**Files:**
- `resources/views/mail/layout.blade.php` — table-based brand shell (cream bg, ink text, logo, footer)
- `app/Mail/OrderConfirmed.php` + `resources/views/mail/order-confirmed.blade.php` (items, totals, shipping, addresses)
- `app/Mail/NewOrderNotification.php` (to sklep@)
- `tests/Feature/OrderMailTest.php`
**Approach:** Inline-styled tables (no Tailwind in mail); amounts from order snapshots; both queued.
**Test scenarios:**
- [ ] Happy: paid order → both mails queued with correct totals
- [ ] Content: promo + free-shipping order renders discount/0 zł rows
- [ ] Edge: paczkomat order shows point code; courier shows address
**Verification:** Mailpit/log inspection in dev; assertions on rendered content.
**Planning-time unknowns:** none.

### Unit 16: Home page

**Goal:** Full canvas home with real products.
**Requirements trace:** R25, R16
**Dependencies:** U5, U7 (product-card)
**Files:**
- `app/Http/Controllers/HomeController.php` — bestsellery (curated flag or top sellers later; MVP: `is_hit`/manual sort), hit tygodnia collection
- `resources/js/pages/home.tsx` — hero + kafle, bestsellery rail, HIT band (wave), O nas, Dlaczego my, ŁAPKalendarz/topbar per canvas
- `resources/js/components/shop/wave-band.tsx`, `benefit-row.tsx`
- `tests/Feature/HomePageTest.php`
**Approach:** Copy verbatim from `copy-dkdog.md`; section anchors `#hit`, `#o-nas` (nav targets); image slots → medialibrary or placeholder assets until client photos (canvas used slots too).
**Test scenarios:**
- [ ] Happy: sections render with seeded products
- [ ] Empty: no hit products → band hidden gracefully
- [ ] Edge: anchors scroll under sticky header correctly (scroll-margin)
**Verification:** Playwright screenshots vs canvas at 3 widths.
**Planning-time unknowns:** hero/lifestyle photography (client) — Deferred (slots).

### Unit 17a: Admin — catalog (Filament)

**Goal:** Products & categories manageable without a developer.
**Requirements trace:** R24 (catalog half)
**Dependencies:** U5
**Files:**
- Filament install (`composer require filament/filament`, panel provider `app/Providers/Filament/AdminPanelProvider.php`, `/admin`, auth = kit users with `is_admin` flag migration)
- `app/Filament/Resources/ProductResource.php` (+ form/table classes per current Filament layout) — sections editor, tone/badge selects, media upload, stock, price inputs in zł ↔ grosze cast
- `app/Filament/Resources/CategoryResource.php`
- `tests/Feature/AdminAccessTest.php`
**Approach:** Money inputs shown in zł (mask), stored grosze; only `is_admin` users pass panel gate.
**Test scenarios:**
- [ ] Happy: admin creates product with image → visible in Sklep
- [ ] Authz: non-admin → 403 on `/admin`
- [ ] Edge: price "40,00" ↔ 4000 round-trips exactly
**Verification:** manual CRUD pass + tests green.
**Planning-time unknowns:** resolved (Phase 6): Filament **v5** is current stable (Aug 2026; v4.12 maintained) — install v5; verify medialibrary plugin compatibility at install, drop to v4 only if a required plugin lags.

### Unit 17b: Admin — operations (Filament)

**Goal:** Orders, messages, promos, dashboard.
**Requirements trace:** R24 (ops half)
**Dependencies:** U17a, U12 (U4, U11 for their resources)
**Files:**
- `app/Filament/Resources/OrderResource.php` — list (status badges, search by number/email), detail (items, totals, paczkomat code), guarded status transitions (paid→processing→shipped→completed)
- `app/Filament/Resources/ContactMessageResource.php` (read, mark handled)
- `app/Filament/Resources/PromoCodeResource.php`
- `app/Filament/Widgets/RecentOrders.php`
- `tests/Feature/AdminOrdersTest.php`
**Approach:** No free-form status edits — only legal transitions exposed; shipped transition optionally stores tracking number field.
**Test scenarios:**
- [ ] Happy: paid → processing → shipped with tracking
- [ ] Guard: pending order cannot jump to shipped
- [ ] Edge: cancelled/failed orders read-only
**Verification:** manual pass + tests.
**Planning-time unknowns:** none.

### Unit 18: Legal, SEO, SSR

**Goal:** Content + technical SEO for a real launch.
**Requirements trace:** R26, R27, R2
**Dependencies:** U2 (pages), U16 (before sitemap)
**Files:**
- `resources/js/pages/legal.tsx` + `app/Http/Controllers/LegalController.php` + `resources/content/legal/*.md` (5 docs; markdown → rendered; text from client/current site — Q3)
- `app/Http/Controllers/SitemapController.php` (`/sitemap.xml`: static + products + categories) · `public/robots.txt`
- `resources/views/app.blade.php` — OG defaults; per-page OG via `<Head>`
- `app/Support/SchemaOrg.php` — Product/Organization JSON-LD injected on product/home
- SSR: `resources/js/ssr.jsx` → `.tsx` aligned with pages, `composer run dev` unchanged, build:ssr in deploy notes
- `tests/Feature/SeoTest.php`
**Approach:** Legal pages get the simple prose layout (serif h1, measure ~65ch); canonical = current URL sans params except page.
**Test scenarios:**
- [ ] Happy: sitemap lists products; robots allows all but /admin, /koszyk, /zamowienie
- [ ] SSR: product page HTML contains name/price without JS
- [ ] Meta: each public page has unique title+description; product OG image = first photo
**Verification:** curl HTML checks; Google Rich Results test on product JSON-LD.
**Planning-time unknowns:** legal text source (Q3) — Resolve Before cutover, pages ship with current-site text placeholder-marked.

### Unit 19: QA hardening + E2E + cutover

**Goal:** Prove the success criteria; prepare the switch.
**Requirements trace:** R30, R31, R32; success criteria 1–6
**Dependencies:** all
**Files:**
- `e2e/` Playwright project: `checkout.spec.ts` (browse→add→checkout→P24 sandbox→admin sees paid order), `contact.spec.ts`, `smoke.spec.ts` (all pages 200 + axe)
- `docs/plans/dkdog-cutover-checklist.md` — 301 map (Woo URLs → new), DNS steps, mail SPF/DKIM check, sitemap submit, backup, rollback plan, RODO notes (retention for orders/contact messages, processor list), `queue:failed` empty check
- `docs/plans/dkdog-deploy-notes.md` — build pipeline (`vite build` + `build:ssr`), SSR node process, queue worker, scheduler, env matrix, HTTPS, backups (hosting target = Q5)
- error pages `resources/js/pages/error.tsx` (404/500 branded)
- Lighthouse CI script (budget: perf ≥90 home/sklep/produkt)
**Test scenarios:**
- [ ] Happy: full paid-order E2E green in sandbox
- [ ] A11y: axe 0 critical on all public pages
- [ ] Perf: budgets met on production build
- [ ] Edge: 404 page branded; direct visit to success URL of unpaid order shows honest pending state
**Verification:** CI-style run of the whole suite; checklist reviewed with client.
**Planning-time unknowns:** cutover window (Q6) — client scheduling only.

---

## Quality bar checklist

- [x] Every unit traces to R-IDs
- [x] Dependencies form a DAG (A→B→C→D→E stages; no cycles)
- [x] Every unit ≥3 test scenarios
- [x] No unit >8 files (U12 at 8; U17 split into 17a/17b for this reason)
- [x] ≤2 new abstractions per unit (CartService, PlaceOrder action, P24 client are the only real abstractions; one per unit)
- [x] Every planning-time unknown classified (blockers: none pre-code; P24 package + Filament version + geowidget details → Phase 6; Q1–Q6 client-owned, none block Stage A/B coding)
- [x] Handoff test: an engineer invents no product behavior — copy, prices, tones, flows, statuses, and error surfaces are all specified

---

## Phase 5–6 review log (2026-08-28)

**CEO review** (scope mode: **HOLD SCOPE**, committed): findings applied — observability added (payment-anomaly admin notifications, `queue:failed` gate in cutover); shadow paths named and tested (stale cart lines, P24 init failure, unknown-order webhook); deployment notes made a deliverable (U19) despite Q5 pending; RODO retention added to cutover.

**Design review** scores: Clarity 8 · Hierarchy 8 · Consistency 8 · Feedback 7→8 (explicit add-to-cart flash) · Error recovery 7→8 (friendly 429 message) · Empty states 8 · Accessibility 8. No dimension left below 7.

**Engineering review**: cart keyed by session-stored `cart_id` (not session id — regeneration would orphan carts); single TS money formatter mirrors the PHP accessor; CSRF exemption located (`bootstrap/app.php`); import never deletes locally (orphan report). Coverage trace: every controller/service/job has a named test.

**Phase 6 research** (targets = lowest-confidence critical sections):
- Przelewy24: `mnastalski/przelewy24-laravel` (create transaction, webhook signature validation, verify) — github.com/mnastalski/przelewy24-laravel
- InPost Geowidget v5: official embed (geowidget.inpost.pl JS/CSS, `<inpost-geowidget>` element, `onpointselect`) — dokumentacja-inpost.atlassian.net, geowidget.inpost.pl/docs; token required → Q7
- Filament: v5 current stable (Aug 2026), v4.12.6 maintained; v4+ requires Laravel ≥11.28 so L12 is fine — filamentphp.com/docs
