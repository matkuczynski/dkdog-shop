# Session Q&A Log: DK DOG Shop Implementation Planning

**Date:** 2026-08-28
**Mode:** New Feature (full storefront into scaffolded Laravel codebase)
**Scope:** Deep (upgraded from Standard after full-shop decision)
**Phases completed:** 0, 1, 2, 3, 4, 5, 6, 7
**Outcome:** Requirements (R1–R32) + full implementation plan (20 units, stages A–E) produced, validated, and deepened. Auto mode granted mid-flow; build begins with Stage A.

---

## Context before superplanning

Earlier in the session (pre-skill): design review of the Claude Design canvas ("Design shop website project", 5 screens) was completed with agreed corrections — WCAG contrast fixes (terra-600 CTAs, ink-900 on ochre, ink-500 for small text), contact-form states, temat routing, labeled addresses, sentence-case Polish, static map, mobile nav addition. Stack chosen by user: Laravel + Inertia. Laravel 12 React starter kit scaffolded into `C:\CLAUDE\DKDOG`; logo fetched from live site.

## Questions & Answers by Phase

### Phase 2: Challenge & Explore

**Q:** What should the shop pages (Sklep, Produkt, Koszyk) be backed by? (Options: phased custom shop — recommended; full custom shop now; headless WooCommerce; frontend only)
**User:** "Full custom shop now."
**AI position:** Recommended phased custom (catalog first, checkout gated later) because dkdog.pl on Woo keeps revenue flowing and payments/shipping is the iceberg. Stated the evidence that would change the recommendation: a required single-cutover replacement — which is what the user chose. Pushed once (as required): full-shop means payments, shipping, orders admin, transactional mail, and PL e-commerce legal enter scope explicitly; offered the cheaper phased path once more.
**Resolved:** Full custom shop, single cutover; risk mitigated by staging units internally (foundation → Kontakt → catalog → cart/checkout → admin/content → QA/cutover) so the site still ships in increments.

**Q:** How deep should this plan's units go? (Foundation + Kontakt detailed — recommended; all 5 pages unitized now)
**User:** "All 5 pages unitized now."
**AI position:** Warned that shop-page units depend on the commerce answer; with full-shop chosen, full unitization became internally consistent, so no second push needed.
**Resolved:** All units written (U1–U19, U17 split a/b), scope upgraded to Deep.

**Q (Gate 2→3):** Ready to proceed to Phase 3 (Define)?
**User:** "1 [Yes — draft requirements] and please work on auto mode now."
**AI position:** Auto mode accepted: remaining decisions made by AI with recorded rationale; only client-owned items (credentials, legal texts, hosting) left as outstanding questions Q1–Q7.
**Resolved:** Phases 3–7 executed autonomously; per-document approval gates collapsed into recorded auto-approvals.

### Phase 4: Structure (auto-resolved ambiguities)

**Q (internal):** File naming, cart storage, payment boundary, shipping integration depth, test depth.
**Resolved:** English component names / Polish URLs; DB-backed cart via session-stored `cart_id`; P24 webhook is source of truth (idempotent, verified); InPost geowidget frontend-only with `paczkomat_code` on order, labels manual; PHPUnit feature tests per unit + Playwright E2E for checkout and contact; money as integer grosze.

### Phase 5–6 (auto)

CEO (HOLD SCOPE) / Design / Engineering reviews run and applied — see "Phase 5–6 review log" in `dkdog-shop-plan.md`. Research resolved: `mnastalski/przelewy24-laravel`, Geowidget v5 official embed (+Q7 token), Filament v5.

---

## Key Decisions

| Decision | Chosen | Phase | Rationale |
|----------|--------|-------|-----------|
| Commerce strategy | Full custom shop, single cutover | 2 | User decision over AI's phased recommendation; revenue continuity via Woo until cutover |
| Plan depth | All 5 pages unitized | 2 | User decision; consistent once full-shop chosen |
| Payments | Przelewy24 via mnastalski package (wrapped) | 3/6 | BLIK-first PL standard; package covers register/webhook/verify |
| Variants | None — size = own product | 3 | Matches real Woo SKUs; kills an abstraction layer |
| Admin | Filament v5 | 3/6 | Current stable; fastest credible admin |
| Cart | Session-stored cart_id, DB rows, merge on login | 4/5 | Guest-first PL norm; survives session regeneration |
| Fonts/SEO | bunny.net; SSR on; sitemap/OG/JSON-LD | 3 | GDPR-friendly; shop SEO is revenue |
| Money | Integer grosze end-to-end | 4 | Float money is a bug factory |

## Positions Where AI Pushed Back

| Topic | AI Position | User Response | Final Resolution |
|-------|------------|---------------|------------------|
| Commerce scope | Phased custom shop first; full shop is an iceberg (payments/shipping/admin/legal) | Chose full shop now | Committed per scope-mode rule; iceberg made explicit scope (R17–R24, R26), staged internally, client-owned blockers isolated to Q1–Q7 so coding never waits |
| Unit depth | Detail only what the commerce decision doesn't invalidate | Chose all pages now | Fully unitized; consistency restored by the full-shop choice |

## Outstanding (client-owned) before cutover

Q1 P24 credentials · Q2 prod SMTP + SPF/DKIM · Q3 legal texts · Q4 Woo export access · Q5 hosting target · Q6 cutover window · Q7 Geowidget token. None block Stage A/B coding.
