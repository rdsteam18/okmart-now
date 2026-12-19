# OKmart Now — Project Status

## Current work · Merchant operations

B3.11 was pushed as `46ac30c`. The [corresponding CI run](https://github.com/rdsteam18/okmart-now/actions/runs/50143919491) passed. The earlier failure list below is historical. New work is local and uncommitted. The owner requested early integration of optional POS and delivery capabilities alongside adaptive storefront controls.

See [merchant operations](merchant-operations.md) for local setup, owner access, dispatch, stock publication, tests and limitations. The local preview and isolated server integrations do not implement the entire B4/B5 commerce backend. Real Neon, owner MFA, vendor connection and mobile GPS verification on staging remain pending.

### Historical B3.11 snapshot

> **Important Distinction:** All V1 **frontend applications (`apps/storefront`, `apps/admin`), shared design system (`@okmart/ui`), typed env boundaries (`@okmart/config`), shared domain contracts (`@okmart/domain`), Customer & Admin PWA manifests/service workers (`B3.11`), and consolidated frontend quality/regression checks** are implemented and locally verified against synthetic demonstration fixtures. Production Neon/Drizzle schemas, Better Auth Customer & Admin MFA, live OTP/email delivery, official GST invoicing, native `.xlsx` workbook parsing/exports, live Razorpay/UPI verification, Cloudinary signed uploads, and `B4`–`B5` backend hardening remain **not implemented yet**.

## 1. Phase Status Summary

| Phase     | Description                                                                     | Status                                                        | Commit Evidence      |
| --------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------- |
| **B2.1**  | Planning & UI/UX baseline approval                                              | **Implemented** _(source docs private/not in public repo)_    | —                    |
| **B2.2**  | Development environment verification & remediation                              | **Implemented**                                               | —                    |
| **B2.3**  | GitHub repository initialization (`main`, `.gitignore`, `.gitattributes`)       | **Implemented**                                               | `5b6ba58`            |
| **B2.4**  | `pnpm` + Turborepo monorepo setup                                               | **Implemented**                                               | `c8f94b9`            |
| **B2.5**  | Storefront (`3000`) & Admin (`3001`) Next.js App Router foundations             | **Implemented & Tested**                                      | `a5f03b1`            |
| **B2.6**  | `@okmart/ui` shared design system & `/dev-preview`                              | **Implemented & Tested** _(browser checks completed in B2.8)_ | `d7df87a`            |
| **B2.7**  | `@okmart/config` typed env validation & secret boundaries                       | **Implemented & Tested**                                      | `3a96d3a`            |
| **B2.8**  | ESLint, Prettier, Vitest, Playwright + `axe-core`, GitHub Actions CI            | **Implemented & Tested**                                      | `4633962`, `9327376` |
| **B2.9**  | Development Baseline v3.0 docs, root policies & AI agent rules                  | **Implemented**                                               | `534d6d4`            |
| **B2.10** | Final development setup verification & Phase B3 readiness sign-off              | **Implemented**                                               | `8d66e8a`            |
| **B3.1**  | Storefront application shell & responsive navigation                            | **Implemented & Tested**                                      | `91c1966`            |
| **B3.2**  | Dynamic Storefront homepage, merchandising sections & local demo catalog        | **Implemented & Tested**                                      | `64dd7db`            |
| **B3.3**  | Categories, brands, offers, search suggestions, filters, sorting & pagination   | **Implemented & Tested**                                      | `584a390`            |
| **B3.4**  | Product details (`/product/[slug]`), variants, weighted produce & Quick View    | **Implemented & Tested**                                      | `6a9206d`            |
| **B3.5**  | Complete `/cart`, sticky bar, coupons, pricing & `/checkout/*` flow             | **Implemented & Tested**                                      | `87356ad`            |
| **B3.6**  | Unified customer authentication (`/login`, `/register`, `/account/*`)           | **Implemented & Tested**                                      | `362f955`            |
| **B3.7**  | Orders, tracking, invoice preview, returns, substitutions, wishlist & Khata     | **Implemented & Tested**                                      | `f09a1dc`            |
| **B3.8**  | Admin application shell, dashboard widgets, role preview & route foundations    | **Implemented & Tested**                                      | `bdd2977`            |
| **B3.9**  | Admin catalog, bulk CSV, inventory ledger, orders, payments, customers & Khata  | **Implemented & Tested**                                      | `18346e3`            |
| **B3.10** | Admin settings, branding, homepage builder, marketing, reports, modules & staff | **Implemented & Tested**                                      | `b5051c4`            |
| **B3.11** | Final frontend integration, `@okmart/domain`, PWAs, 320px/1440px & B4 handoff   | **Implemented & Tested**                                      | Pending approval     |
| **B4**    | Core backend (`@okmart/db`, `@okmart/security`), V1 APIs & commerce integration | **Planned — Ready for Handoff**                               | —                    |
| **B5**    | Hardening, strict CSP (`ThemeScript`), PWAs, onboarding & release               | **Planned**                                                   | —                    |

## 2. Recorded Verification Evidence (B2.8 – B3.11)

- **Quality gate (`pnpm check` in B3.11):** Formatting check (`prettier --check .`), `5/5` workspace `lint` tasks (`@okmart/config`, `@okmart/domain`, `@okmart/ui`, `@okmart/storefront`, `@okmart/admin`), `5/5` workspace `typecheck` tasks, and `70` unit tests across `14` Vitest files (adding `tests/unit/domain-pwa.test.ts`) passed.
- **Coverage (`pnpm test:coverage` in B2.8):** `99.24%` line coverage (`99.3%` statements, `97.08%` branches, `100%` functions) across the selected B2.8 pure theme, config, and utility modules — **not** full-project coverage of unimplemented packages or React components.
- **Full consolidated Playwright + `axe-core` regression (B3.11):** `22/24` tests passed in the initial sequential `pnpm test:e2e` pass (`2` failed from a Windows OneDrive `.next/dev` `EPERM` lock in `admin-config.spec.ts` and a cold 45s dev timeout in 7-route `storefront.spec.ts:992`), after which `admin-config.spec.ts` (`2/2` via built server mode) and `storefront.spec.ts:992` (`1/1` with `test.slow()`) passed in targeted reruns (`24/24` verified across `storefront.spec.ts`, `admin.spec.ts`, `admin-ops.spec.ts`, `admin-config.spec.ts`, `pwa-offline.spec.ts`, and `production-guard.spec.ts`). Covers desktop/mobile viewports (`320px`, `375px`, `1280px`, `1440px`), zero overflow, PWA manifests + offline safety locks, unconfigured production gating, and automated `wcag2a`/`wcag2aa` `axe-core` checks — **not** manual screen-reader certification or Lighthouse profiling (not run).
- **Production builds (B3.11):** `pnpm build:storefront` (`49` routes including `/manifest.webmanifest`) and `pnpm build:admin` (`24` routes including `/manifest.webmanifest`) both passed sequentially.
- **Dependency audit (B2.8):** `pnpm audit` reported `0` known vulnerabilities prior to adding `zustand@5.1.0` in B3.1; `@okmart/domain` added zero external npm dependencies.

## 3. Remote CI Status

- B2.8 pushes (`4633962` run `50038487181`, `9327376` run `50039498592`), B2.9 push (`534d6d4` run `50040617887`), B2.10 push (`8d66e8a` run `50041777604`), B3.1 push (`91c1966` run `50052231827`), B3.2 push (`64dd7db` run `50061142398`), B3.3 push (`584a390` run `50069323942`), B3.4 push (`6a9206d` run `50075560300`), B3.5 push (`87356ad` run `50089114716`), and B3.6 push (`362f955` run `50104103252`) completed with `failure` in GitHub Actions.
- **Owner Action Required for CI:** Inspect workflow run `https://github.com/rdsteam18/okmart-now/actions/runs/50104103252` directly via authenticated GitHub repository UI (HTTP `403` prevents automated log download). All local B3.11 Windows checks (`70/70` unit tests, both production builds, and `24/24` verified E2E tests across full + targeted reruns) passed.

## 4. Deferred / Open Items

- **Deferred to B5:** Production Content Security Policy (CSP) compatibility for the pre-hydration `ThemeScript`.
- **Blocked (Owner Decision):** Final brand logo approval (no logo invented).
- **Unavailable Locally:** Confidential planning source files (`00-READ-ME` through `10-CLAUDE`) are not stored in the public repository; `docs/planning/` remains reserved and Git-ignored for local owner-provided copies.
