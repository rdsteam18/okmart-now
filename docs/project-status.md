# OKmart Now — Project Status

Last updated for **Phase B3.5**.

> **Important Distinction:** Current completed work covers the **monorepo, Next.js application foundations, shared UI design system, environment boundaries, quality tooling, CI pipelines, responsive Storefront shell (`B3.1`), configuration-driven dynamic Storefront homepage (`B3.2`), catalog browsing, search, filters, sorting, and pagination (`B3.3`), product details, variants, weighted estimation, Quick View, wishlist, share, and recently viewed (`B3.4`), and full cart and multi-step checkout frontend with pure paise pricing, demo coupons, serviceability, payment UI, and explicitly non-persistent development simulations (`B3.5`)**. Production database, Neon/Drizzle schemas, Better Auth/OTP, real stock reservation, authoritative server quotes, GST invoicing, real Razorpay/UPI verification, Khata ledgers, and admin workflows are **not implemented yet** and belong to Phases B3.6–B5.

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
| **B3.5**  | Complete `/cart`, sticky bar, coupons, pricing & `/checkout/*` flow             | **Implemented & Tested**                                      | Pending approval     |
| **B3.6+** | Remaining Storefront & Admin frontend phases (`B3.6`–`B3.11`)                   | **Planned**                                                   | —                    |
| **B4**    | Core backend (`@okmart/db`, `@okmart/security`), V1 APIs & commerce integration | **Planned**                                                   | —                    |
| **B5**    | Hardening, strict CSP (`ThemeScript`), PWAs, onboarding & release               | **Planned**                                                   | —                    |

## 2. Recorded Verification Evidence (B2.8 – B3.5)

- **Quality gate (`pnpm check` in B3.5):** Formatting check (`prettier --check .`), `4/4` workspace `lint` tasks, `4/4` workspace `typecheck` tasks, and `40` unit tests across `8` Vitest files (`theme-config.test.ts`, `env-config.test.ts`, `utils.test.ts`, `storefront-shell.test.ts`, `homepage-catalog.test.ts`, `catalog-search.test.ts`, `product-details.test.ts`, `cart-checkout.test.ts`) passed.
- **Coverage (`pnpm test:coverage` in B2.8):** `99.24%` line coverage (`99.3%` statements, `97.08%` branches, `100%` functions) across the selected B2.8 pure theme, config, and utility modules — **not** full-project coverage of unimplemented packages or React components.
- **Browser & accessibility tests (B3.5 targeted run):** `12` Playwright Chromium tests (`tests/e2e/storefront.spec.ts` & `tests/e2e/production-guard.spec.ts`) passed (`3.8m`), adding end-to-end coverage for direct unverified `/checkout/success` and step prerequisite redirects, desktop Cart Drawer free-delivery progress, full `/cart` coupon validation (`EXPIRED20` rejection, `FRESH10` discount) & out-of-stock/weighted controls, unified desktop `/checkout` simulation, mobile `/checkout/address` -> `/checkout/delivery` -> `/checkout/payment` -> `/checkout/upi` 12-digit UTR format validation & pending backend verification state, production demo gating on `/cart` and `/checkout`, dark-mode contrast (`axe-core`), and mobile zero overflow — **not** a substitute for full manual WCAG 2.2 AA certification.
- **Production builds:** `pnpm build:storefront` passed (`28` App Router route entries including `ƒ /cart`, `/checkout`, `/checkout/address`, `/checkout/delivery`, `/checkout/payment`, `/checkout/upi`, `/checkout/success`, and `/checkout/failed`, with demo catalog gated off in production builds unless `OKMART_ALLOW_DEMO_CATALOG="true"` and `noindex, nofollow` metadata set); `pnpm build:admin` passed in B2.8 (`apps/admin` unchanged except `<main>` wrapper on `/dev-preview`).
- **Dependency audit (B2.8):** `pnpm audit` reported `0` known vulnerabilities prior to adding `zustand@5.1.0` in B3.1; no new packages were added in B3.2, B3.3, B3.4, or B3.5.

## 3. Remote CI Status

- B2.8 pushes (`4633962` run `50038487181`, `9327376` run `50039498592`), B2.9 push (`534d6d4` run `50040617887`), B2.10 push (`8d66e8a` run `50041777604`), B3.1 push (`91c1966` run `50052231827`), B3.2 push (`64dd7db` run `50061142398`), B3.3 push (`584a390` run `50069323942`), and B3.4 push (`6a9206d` run `50075560300`) completed with `failure` in GitHub Actions.
- Raw GitHub Actions job logs and `playwright-failure-artifacts` return HTTP `403` without authenticated repository admin rights, so the remote CI failure remains **unresolved** pending owner log inspection in GitHub Actions (`https://github.com/rdsteam18/okmart-now/actions/runs/50075560300`). Local Windows targeted Playwright + `axe-core` checks (`12/12` in B3.5) passed.

## 4. Deferred / Open Items

- **Deferred to B5:** Production Content Security Policy (CSP) compatibility for the pre-hydration `ThemeScript`.
- **Blocked (Owner Decision):** Final brand logo approval (no logo invented).
- **Unavailable Locally:** Confidential planning source files (`00-READ-ME` through `10-CLAUDE`) are not stored in the public repository; `docs/planning/` remains reserved and Git-ignored for local owner-provided copies.
