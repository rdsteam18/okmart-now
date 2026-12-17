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
| **B2.9**  | Development Baseline v3.0 docs, root policies & AI agent instructions     | **In progress**                                                       |
| **B2.10** | Pre-backend readiness review & final foundation sign-off                  | **Planned**                                                           |

## Phase B3 — Core Backend, Database & Authentication _(Planned)_

- `@okmart/db`: Neon PostgreSQL connection, Drizzle ORM schemas, Drizzle Kit migrations, separate runtime vs migration roles, and PostgreSQL RLS foundations.
- `@okmart/security`: Better Auth integration (customer & admin session boundaries, Google/mobile OTP/email/password auth, Admin MFA, reauthentication, RBAC, encryption at rest, audit logging).
- `@okmart/domain` & versioned REST API foundations + PostgreSQL-backed job queue.

## Phase B4 — V1 Grocery Commerce & Admin Implementation _(Planned)_

- Catalog, categories, brands, variants, barcodes, FTS + `pg_trgm` + Hinglish search.
- Storefront cart, wishlist, buy again, coupons/deals, checkout, COD, verified manual UPI QR, Razorpay, Khata credit, invoices, returns/substitutions.
- Independent online inventory, atomic stock reservation, batch/expiry tracking, picking, suppliers, purchases, expenses.
- Admin dashboard, Kanban/table orders, dynamic branding, theme preview/publish/rollback, drag-and-drop homepage builder, English & Hindi i18n.

## Phase B5 — Hardening, PWA & White-Label Launch Readiness _(Planned)_

- Production CSP (including `ThemeScript` CSP compatibility), security hardening, performance & accessibility audits, backup/recovery verification, customer & admin PWAs, and white-label onboarding.

## Post-V1 Milestones _(Planned)_

- **V2:** GoFrugal & external POS integration bridge (CSV, Excel, REST, webhook), WhatsApp/SMS/push notifications, Parchi photo ordering, abandoned cart reminders, subscriptions, reviews, advanced analytics/support.
- **V3:** Rider app, live GPS & ETA, route optimization, multi-branch & dark-store routing, wallet, loyalty, referrals, scaling.
