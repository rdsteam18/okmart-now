# OKmart Now — Development Roadmap

## Phase B2 — Foundation & Setup

| Phase     | Scope                                                                     | Status                                                                |
| --------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **B2.1**  | Planning & UI/UX baseline approval                                        | **Implemented** _(owner-confirmed; source docs kept private)_         |
| **B2.2**  | Development environment verification & workspace toolchain setup          | **Implemented**                                                       |
| **B2.3**  | GitHub repository initialization (`main`, `.gitignore`, `.gitattributes`) | **Implemented**                                                       |
| **B2.4**  | `pnpm` + Turborepo monorepo structure (`apps/*`, `packages/*`)            | **Implemented**                                                       |
| **B2.5**  | Storefront (`3000`) and Admin (`3001`) Next.js App Router foundations     | **Implemented & Tested**                                              |
| **B2.6**  | `@okmart/ui` Modern Emerald design system, bundled fonts & theme toggle   | **Implemented & Tested** _(deferred browser checks verified in B2.8)_ |
| **B2.7**  | `@okmart/config` typed public/server env boundaries & `.env.example`      | **Implemented & Tested**                                              |
| **B2.8**  | ESLint, Prettier, Vitest + V8 coverage, Playwright + `axe-core`, CI       | **Implemented & Tested**                                              |
| **B2.9**  | Development Baseline v3.0 docs, root policies & AI agent instructions     | **Implemented**                                                       |
| **B2.10** | Final development setup verification & Phase B3 readiness sign-off        | **Implemented**                                                       |

## Phase B3 — Frontend Development _(Planned)_

> **Mock & Adapter Rule:** Where backend database, authentication, or payment services are not yet implemented, Phase B3 uses strictly typed mock data and clearly identified temporary service adapters—never representing mock behavior as production functionality.

| Step      | Scope                                                                                                |
| --------- | ---------------------------------------------------------------------------------------------------- |
| **B3.1**  | Storefront application shell and responsive navigation _(Implemented & Tested)_                      |
| **B3.2**  | Dynamic homepage and merchandising sections _(Implemented & Tested)_                                 |
| **B3.3**  | Categories, brands, search and product listing _(Implemented & Tested)_                              |
| **B3.4**  | Product details, variants and quick view _(Implemented & Tested)_                                    |
| **B3.5**  | Cart and checkout interface _(Implemented & Tested)_                                                 |
| **B3.6**  | Authentication and customer account interface _(Implemented & Tested)_                               |
| **B3.7**  | Orders, tracking, wishlist and Khata interfaces _(Implemented & Tested)_                             |
| **B3.8**  | Admin application shell and dashboard _(Implemented & Tested)_                                       |
| **B3.9**  | Admin catalog, inventory and order interfaces _(Implemented & Tested)_                               |
| **B3.10** | Admin settings, marketing, reports and remaining V1 interfaces _(Implemented & Tested)_              |
| **B3.11** | Frontend integration readiness, responsive testing and accessibility review _(Implemented & Tested)_ |

## Owner-requested work across releases

[Merchant operations](merchant-operations.md) brings selected capabilities from V2 and V3 forward. It adds optional stock ingestion and publication, a delivery partner register, foreground GPS sharing and dependency-aware settings. Remaining POS and rider work includes online order push, scheduled reconciliation, third-party delivery bookings and background rider functionality. V1 order and checkout integration remains a prerequisite for end-to-end live sales.

## Phase B4 — Core Backend, Database, Auth & V1 Integration _(Planned)_

- Catalog, categories, brands, variants, barcodes, FTS + `pg_trgm` + Hinglish search.
- Storefront cart, wishlist, buy again, coupons/deals, checkout, COD, verified manual UPI QR, Razorpay, Khata credit, invoices, returns/substitutions.
- Independent online inventory, atomic stock reservation, batch/expiry tracking, picking, suppliers, purchases, expenses.
- Admin dashboard, Kanban/table orders, dynamic branding, theme preview/publish/rollback, drag-and-drop homepage builder, English & Hindi i18n.

## Phase B5 — Hardening, PWA & White-Label Launch Readiness _(Planned)_

- Production CSP (including `ThemeScript` CSP compatibility), security hardening, performance & accessibility audits, backup/recovery verification, customer & admin PWAs, and white-label onboarding.

## Post-V1 Milestones _(Planned)_

- **V2:** GoFrugal & external POS integration bridge (CSV, Excel, REST, webhook), WhatsApp/SMS/push notifications, Parchi photo ordering, abandoned cart reminders, subscriptions, reviews, advanced analytics/support.
- **V3:** Rider app, live GPS & ETA, route optimization, multi-branch & dark-store routing, wallet, loyalty, referrals, scaling.
