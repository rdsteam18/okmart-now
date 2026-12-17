# OKmart Now — System Architecture

## 1. Monorepo Structure

```text
apps/
  storefront/          # Customer PWA (@okmart/storefront, port 3000)
  admin/               # Merchant Admin PWA (@okmart/admin, port 3001)
packages/
  ui/                  # @okmart/ui — Modern Emerald design system & components (Implemented)
  config/              # @okmart/config — Typed public/server env boundaries (Implemented)
  domain/              # @okmart/domain — Shared domain logic (Planned)
  db/                  # @okmart/db — Drizzle schema & Neon DB client (Planned)
  integrations/        # @okmart/integrations — Payment/media/POS adapters (Planned)
  i18n/                # @okmart/i18n — English & Hindi translations (Planned)
  security/            # @okmart/security — Auth/RBAC/audit/crypto helpers (Planned)
  utils/               # @okmart/utils — Pure shared helpers (Planned)
docs/                  # Public baseline documentation (docs/planning/ is Git-ignored)
tests/                 # Vitest unit tests & Playwright + axe-core E2E tests
```

## 2. Technology Stack: Installed vs Planned

| Layer                   | Technology                                                                                                               | Status                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| **Runtime & Monorepo**  | Node.js `24.21.0`, pnpm `10.34.10`, Turborepo `2.11.17`                                                                  | **Installed & Active** |
| **Web Frameworks**      | Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript `5.9.3` (strict)                                               | **Installed & Active** |
| **UI & Styling**        | Tailwind CSS `4.3.5`, `@okmart/ui` (Radix `1.9.0`, Lucide `1.94.0`, bundled Inter & Noto Sans Devanagari)                | **Installed & Active** |
| **Env Validation**      | `@okmart/config`, `zod` `4.6.7`, `server-only` `0.0.1`                                                                   | **Installed & Active** |
| **Quality & CI**        | ESLint `9.39.5`, Prettier `3.10.3`, Vitest `5.1.2`, Playwright `1.66.0`, `@axe-core/playwright` `4.14.1`, GitHub Actions | **Installed & Active** |
| **Database & ORM**      | Neon PostgreSQL, Drizzle ORM, Drizzle Kit, PostgreSQL FTS & `pg_trgm`                                                    | **Planned (B3+)**      |
| **Authentication**      | Better Auth (Google, mobile OTP, email, password, Admin MFA)                                                             | **Planned (B3+)**      |
| **State & Data**        | Zustand `5.1.0` _(installed in `@okmart/storefront`)_, TanStack Query _(planned B4+)_                                    | **Partial (B3+)**      |
| **Media & Payments**    | Cloudinary uploads + validated external image URLs, Razorpay                                                             | **Planned (B4+)**      |
| **Jobs, API & Hosting** | Versioned REST APIs, PostgreSQL-backed background jobs, Vercel, Customer & Admin PWAs                                    | **Planned (B3–B5)**    |

## 3. Architectural Principles & Boundaries

1. **Merchant Isolation:** Every merchant receives an independent deployment (Storefront + Admin on Vercel or equivalent) connected to its own dedicated Neon PostgreSQL database and encrypted secrets. No multi-tenant shared database is used.
2. **Application Separation:** Storefront (`okmartnow.com`) and Admin (`admin.okmartnow.com`) share domain/UI/security packages but maintain separate Next.js apps, independent theme storage keys, and isolated session boundaries.
3. **Configuration vs Merchant Settings:** Infrastructure URLs and secrets live in environment variables (`@okmart/config`); store branding, themes, hours, delivery zones, payment availability, GST preferences, feature flags, inventory mode, homepage content, and merchant integration settings belong in validated database records.
4. **Inventory Mode Boundary:** Supports independent online inventory (V1) and external POS-connected authoritative inventory (V2), without implementing any counter POS billing features.
5. **PWA Caching Boundary:** Offline browsing and cart persistence are permitted; offline checkout, payment processing, and caching of sensitive admin, authentication, or payment data are prohibited.
6. **Temporary Storefront Adapter Boundary (`B3.1`–`B3.5`):** `apps/storefront` renders a validated 10-type dynamic homepage (`validateHomepageConfig`, `HomepageRenderer`), catalog browsing/search views (`queryCatalogProducts`, `scoreProductMatch`, `buildSearchSuggestions`, `/api/catalog/suggestions`), `/product/[slug]` product details & responsive Quick View (`ProductDetailView`, `ProductQuickView`, `getProductDetailData`), and full cart/checkout UI (`/cart`, `/checkout`, `/checkout/address`, `/checkout/delivery`, `/checkout/payment`, `/checkout/upi`, `/checkout/success`, `/checkout/failed`) backed by `getCatalogSnapshot()`, `getStorefrontHomepageData()`, and `getCheckoutAdapterData()` using `39` local PNG assets (`public/images/demo/`) and `50` typed demonstration grocery products across `12` nested categories and `8` brands.
7. **Cart & Checkout Simulation Boundary (`B3.5`):** Pure domain helpers in `apps/storefront/src/lib/checkout/` (`pricing.ts`, `coupons.ts`, `serviceability.ts`) perform integer-paise subtotal, MRP savings (kept separate from payable discounts), demo coupon stacking/threshold checks, delivery fee, small-cart fee, and optional free-delivery threshold calculations, while `contracts.ts` defines the replaceable B4 REST interfaces (`/checkout/quote`, stock reservation, order placement, payment initiation/verification). Non-sensitive cart lines, applied coupon codes, item substitution choices, and out-of-stock acknowledgement live in `localStorage`; shopper session flags, checkout addresses, delivery slots, selected payment methods, UTR references, and demo checkout outcomes remain strictly in-memory so zero PII, tokens, or payment secrets persist client-side. Authoritative quotes, GST tax breakdowns/invoices, stock reservations, Better Auth sessions, Razorpay orders, Khata ledgers, and UPI verification are deferred to B4. In `NODE_ENV === "production"` without a backend catalog, `/cart` and `/checkout/*` emit `noindex, nofollow` metadata and remain gated behind `OKMART_ALLOW_DEMO_CATALOG="true"`.
8. **Customer Authentication & Account Boundary (`B3.6`):** Unified auth routes (`/login`, `/register`, `/verify`, `/forgot-password`, `/reset-password`) and account routes (`/account`, `/account/profile`, `/account/addresses`, `/account/addresses/new`, `/account/addresses/[id]`, `/account/settings`, `/account/sessions`, `/account/privacy`, plus navigation foundations for `/account/orders`, `/account/wishlist`, and `/account/khata`) are driven by `getAuthAdapterData()` (`UNCONFIGURED_AUTH_CONFIG` fallback when demo mode is off) and validated via `apps/storefront/src/lib/auth/validation.ts` (Indian `+91` mobile normalization, email/password strength, open-redirect-safe `sanitizeReturnDestination`, reset token checks, last-method unlink protection). `contracts.ts` cleanly separates upcoming Better Auth endpoints (`/api/auth/*`) from OKmart App APIs (`/api/v1/account/*`). Checkout and Account Address Book share `<AddressForm />` (`AddressSection`) and `validateDeliveryAddress` with dynamic `evaluateServiceability` revalidation. All customer session status, profile fields, saved addresses, linked methods, synthetic sessions, privacy requests, and checkout identity stay strictly in-memory (`logoutCustomerSession()` wipes private state while preserving theme, language, and guest cart); passwords, OTPs, PII, and auth tokens are never stored in `localStorage`, and marketing opt-in defaults remain unchecked.
9. **Orders, Tracking, Returns, Substitutions, Wishlist & Khata Boundary (`B3.7`):** Orders (`/account/orders`, `/account/orders/[id]`, `/track`, `/invoice`, `/cancel`, `/return`, `/substitution`), Wishlist (`/account/wishlist`), and Khata (`/account/khata`) are powered by `getOrdersAdapterData()`, `getOrderDetailAdapterData()`, `getKhataAdapterData()`, and `getWishlistAdapterData()` (`isDemoMode` strictly gated off in unconfigured production). Pure domain logic in `apps/storefront/src/lib/orders/` (`helpers.ts`, `contracts.ts`) and `apps/storefront/src/lib/khata/` (`helpers.ts`, `contracts.ts`) keeps historical order price snapshots (`historicalUnitPricePaise`) separate from live catalog prices, keeps `PaymentStatus` strictly independent of `OrderStatus`, labels all invoice previews `DEMO — NOT A TAX INVOICE` (no invented GSTIN or official tax numbers), enforces remaining returnable quantity bounds (`fulfilled - previouslyReturned`), rejects silent substitution upgrades, reconciles Buy Again against current catalog availability/prices via `reconcileBuyAgainItems`, and derives Khata limits (`₹2,500`) & outstanding balance (`₹500`) from the shared `DEMO_CHECKOUT_CONFIG.paymentConfig.khata` source used in checkout. Interactive cancellation, return, substitution, invoice email, and Khata repayment previews remain strictly in-memory and clear cleanly on logout; guest wishlist stays in `localStorage` until B4 cross-device sync.
