# Changelog

## Unreleased · Merchant operations

- Added store-wide feature controls, a compact shopping layout, a delivery partner register, private rider and viewer links, and opt-in location sharing.
- Added owner-only operations with Better Auth and TOTP, a Neon/Drizzle migration and a permission-limited, searchable stock feed.
- Added CSV and XLSX column mapping, full replacement inventory uploads, a GoFrugal preview and a versioned ingestion endpoint.
- See [setup and rollout limitations](docs/merchant-operations.md). No production credentials or vendor activation are included.

All notable milestone changes to **OKmart Now** are documented in this file.

## [Unreleased] — Phase B3.11

- **Shared Contracts (`@okmart/domain`):** Implemented `packages/domain` unifying `CanonicalOrderStatus`, `CanonicalPaymentStatus`, `CanonicalHomepageSectionType`, `LocalizedText`, `formatInrFromPaise`, `computeAvailableStock`, `computeKhataAvailablePaise`, and status/coupon normalizers across Storefront & Admin without external dependencies (`tests/unit/domain-pwa.test.ts`, bringing total unit tests to `70`).
- **Storefront & Admin PWAs + Offline Safety:** Added independent `app/manifest.ts` (`/manifest.webmanifest`), temporary PNG/SVG icons, `public/sw.js` service workers, and `StorefrontPwaManager` / `AdminPwaManager` with install prompts (non-interruptive on `/checkout`), safe `SKIP_WAITING` update notifications, conservative bounded public catalog caching (network-first respecting `no-store` & production gates), zero PII/financial/auth caching, and strict Admin offline mutation blocking inside `AdminOpsProvider` and `AdminConfigProvider`.
- **Responsive, Accessibility & B4 Readiness:** Fixed `320px` Admin top header spacing while preserving `>= 44px` touch targets, verified `0` broken static links across `46` Storefront + `23` Admin routes, documented B4 handoff architecture in `docs/backend-integration-readiness.md`, and verified `pnpm check`, `pnpm build:storefront`, `pnpm build:admin`, and `24/24` E2E tests (`22/24` initial pass + targeted reruns).

## Phase B3.10 — Admin Settings, Marketing, Reports & Merchant Config (`b5051c4`)

- Built remaining V1 `apps/admin` configuration, merchandising, finance-ops, reporting, and governance modules powered by `AdminConfigProvider`, `getAdminConfigData()` (production demo-gated), and pure validators in `apps/admin/src/lib/admin-config/helpers.ts`:
  - **Store Settings & 9-Step Onboarding Wizard (`/settings`):** Business info, optional FSSAI/GSTIN, operating hours/holidays, operating modes, rain/surge fee, minimum order, policy placeholders, and revisit-safe onboarding wizard (explicitly not provisioning live infra).
  - **Theme & Branding (`/branding`):** Sanitized Storefront & independent Admin themes using `@okmart/ui` helpers, live light/dark preview, >= `4.5:1` WCAG AA contrast enforcement before publish, version history & rollback (zero arbitrary CSS/JS).
  - **Homepage Builder & Banners (`/homepage`):** Drag-and-drop and keyboard-accessible section ordering across B3.2 section types, locked navigation/legal blocks, desktop/mobile preview, versioned rollback, and banner management.
  - **Coupons, Delivery, Suppliers & Expenses (`/coupons`, `/delivery`, `/suppliers`, `/expenses`):** Coupon bounds & daily deals, synthetic delivery zones & overlap-validated slots/pickup, supplier purchases connected to `AdminOpsProvider` stock inward (blocking duplicate invoice inwarding), and non-statutory integer-paise expense logging.
  - **Reports, Modules, Staff, Security & Integrations (`/reports`, `/modules`, `/staff`, `/security`, `/integrations`):** `15` report views with formula-safe CSV & print/PDF (`.xlsx` deferred), dependency-checked V1 modules with locked mandatory security controls + V2/V3 future cards, last-owner staff protection + custom permissions, audit/sessions/MFA/restore preview telemetry, secret-free integration contracts, and `6` Vitest unit test groups (`tests/unit/admin-config.test.ts`, bringing total unit tests to `68`).

## Phase B3.9 — Admin Catalog, Inventory & Order Management (`18346e3`)

- Built functional `apps/admin` operational modules backed by unified in-memory `AdminOpsProvider`, `getAdminOpsData()` (`DEMO_ADMIN_OPS_SNAPSHOT` gated strictly off in unflagged production), and pure helpers in `apps/admin/src/lib/admin-ops/helpers.ts`:
  - **Products & Bulk Catalog (`/products`):** Search (name, SKU, barcode), category/brand/status/availability filters, sorting, pagination, bulk status/archival actions, 7-tab Product Editor, Live Storefront Product Preview, Spreadsheet Bulk Price Editor, and bounded Bulk CSV Import/Export with duplicate SKU detection and spreadsheet formula-injection protection (`.xlsx` native parsing deferred).
  - **Categories & Brands (`/categories`, `/brands`):** Nested category hierarchy with cycle detection, duplicate slug validation, and archival dependency checks.
  - **Inventory (`/inventory`):** Variant-level on-hand/reserved/available stock, low-stock & expiry alerts, mobile barcode scanner foundation, Independent (V1) vs read-only External POS (V2 preview) mode switch, confirmed inward/adjustment/write-off/physical-count/recall actions, and immutable movement ledger.
  - **Orders, Substitutions, Weighted Produce & Returns (`/orders`):** List and Kanban views, valid status transitions (`VALID_ORDER_TRANSITIONS`), manual batch-optional printable packing slips, weighted actual-gram adjustment preview, substitution approval preview, and separated Cancellation/Return/Replacement approval, refund eligibility, and damaged/expired non-restock guards.
  - **Payments, Customers & Khata (`/payments`, `/customers`, `/khata`):** COD/UPI/Razorpay/Khata monitoring, distinct Submitted UTR vs Verified UPI confirmation dialog, refund caps, masked customer profiles + notes, Khata approvals/limits/repayments, and `6` Vitest unit test groups (`tests/unit/admin-ops.test.ts`, bringing total unit tests to `62`).

## Phase B3.8 — Admin Panel Shell & Dashboard (`bdd2977`)

- Implemented the `apps/admin` Administration Shell & Dashboard (`AdminStateProvider`, `AdminShell`, `AdminDashboardView`, `AdminModulePlaceholderView`, `AdminLoginView`) backed by React Context (zero new dependencies) and `@okmart/ui` icon exports (`BarChart3`, `Boxes`, `ExternalLink`, `FileText`, `Layers`, `Receipt`, `Users`, `Volume2`, `VolumeX`, `Webhook`).
- Added desktop sidebar, `375px` mobile `Sheet` drawer, global module search jumpbox, operating status selector with confirmation `Dialog`, slide-over Notification Center (`unreadOnly`, mark read, sound alert UI toggle), bilingual English/Hindi reload persistence (`okmart-admin-lang`), independent `okmart-admin-theme` switching, Storefront preview link, and Role View Switcher (`Owner`, `Store Manager`, `Order Packer`, `Custom`).
- Built `16` customizable dashboard widgets (KPI cards, lightweight inline `<svg>` Sales Trend bar chart, Recent Orders, Top-Selling Products, Inventory Alerts, and Quick Actions) with `Today` / `Last 7 Days` / `Last 30 Days` snapshots, error/empty state handling, separate `/login` Admin Sign-In foundation, `20` scaffolded `noindex, nofollow` admin module routes (`/orders` through `/integrations`), production demo gating (`getAdminAdapterData`), and `6` Vitest unit tests (`tests/unit/admin-dashboard.test.ts`, bringing total unit tests to `56`).

## Phase B3.7 — Orders, Tracking, Returns, Substitutions, Wishlist & Khata (`f09a1dc`)

- Built full Customer Order History (`/account/orders`), Order Details (`/account/orders/[id]`), Vertical Tracking Timeline (`/track`), Print-friendly Invoice Preview (`/invoice` labeled `DEMO — NOT A TAX INVOICE`), Pre-dispatch Cancellation (`/cancel`), Item-level Return/Replacement (`/return`), and Explicit Substitution Review (`/substitution`).
- Added typed Order & Khata domain models, B4 API contracts, and pure helpers (`apps/storefront/src/lib/orders/*`, `apps/storefront/src/lib/khata/*`), production-gated server adapters (`orders-khata-adapter.ts`), historical price snapshot fixtures + synthetic Khata ledger (`demo-orders-khata.ts`), `BuyAgainDialog` live catalog reconciliation (`reconcileBuyAgainItems`), and `5` Vitest test groups in `tests/unit/orders-khata.test.ts` (bringing total unit tests to `50`).
- Implemented browser-synchronized `/account/wishlist` (`WishlistView`) and `/account/khata` (`KhataView`) unified with B3.5 Khata checkout limits (`₹2,500` limit / `₹500` balance / `₹2,000` available), immutable ledger table, repayment amount validation, in-memory logout cleanup, and `noindex, nofollow` route protection.

## Phase B3.6 — Customer Authentication & Account Frontend (`362f955`)

- Built unified authentication UI (`AuthShell`, `UnifiedAuthCard`, `MobileOtpPanel`, `EmailAuthPanel`, `GoogleAuthPanel`, `VerifyView`, `ForgotPasswordView`, `ResetPasswordView`) backing `/login`, `/register`, `/verify`, `/forgot-password`, and `/reset-password` with configuration-driven provider toggles, password strength/visibility controls, open-redirect-safe `returnTo` sanitization, non-enumerating errors, and no fake OTP/password persistence.
- Added typed auth contracts (`apps/storefront/src/lib/auth/types.ts`, `contracts.ts`) mapping Better Auth (`/api/auth/*`) vs. OKmart App APIs (`/api/v1/account/*`), validation utilities (`validation.ts`), production-gated `getAuthAdapterData()`, and `5` Vitest test groups in `tests/unit/auth-account.test.ts` (bringing total unit tests to `45`).
- Built `/account`, `/account/profile`, `/account/addresses`, `/account/addresses/new`, `/account/addresses/[id]`, `/account/settings`, `/account/sessions`, `/account/privacy`, and B3.7 foundations (`/account/orders`, `/account/wishlist`, `/account/khata`), unifying in-memory session status, shared `<AddressForm />` + dynamic pincode serviceability with checkout, logout wiping, and `noindex, nofollow` protection.

## Phase B3.5 — Complete Cart & Checkout Frontend (`87356ad`)

- Built full `/cart` page (`CartPageView`, `CartItemsList`, `BillSummaryCard`, `CouponPanel`, `FreeDeliveryProgress`, recommended additions), upgraded desktop `CartDrawer` to share cart pricing and free-delivery threshold progress, and added scroll-gated mobile `StickyCartBar` (`scrollY > 160` above `MobileBottomNav`).
- Added integer-paise checkout domain modules (`apps/storefront/src/lib/checkout/types.ts`, `contracts.ts`, `coupons.ts`, `pricing.ts`, `serviceability.ts`), development fixtures (`demo-checkout.ts`), production-gated server adapter (`checkout-adapter.ts`), and 4 Vitest suites (`tests/unit/cart-checkout.test.ts`, bringing total unit tests to `40`).
- Implemented desktop unified `/checkout` and mobile step-by-step `/checkout/address`, `/checkout/delivery`, `/checkout/payment`, `/checkout/upi` (12-digit UTR format validation with explicit pending backend confirmation), `/checkout/success`, and `/checkout/failed` with strict in-memory session/address/payment state (no client-side PII/token persistence), `noindex, nofollow`, and unverified simulation route guards.

## Phase B3.4 — Product Details, Variants & Quick View (`6a9206d`)

- Replaced `/product/[slug]` placeholder with dynamic server-rendered product details (`getProductDetailData`, `ProductDetailView`), canonical/Open Graph metadata foundation (`noindex, nofollow` while demo), HTTP `404` protection for unknown/disabled slugs, desktop 2-column layout, and mobile sticky purchase bar above `MobileBottomNav`.
- Extended `Product`, `ProductVariant`, `ProductSaleType`, `WeightedProductConfig`, and `ProductDetailsInfo` types plus `format.ts` helpers (`resolveRequestedVariant`, `calculateSavingsPaise`, `calculateUnitPriceDisplay`, `validateWeightedGrams`, `calculateWeightedEstimatedPricePaise`, `buildProductGalleryImages`).
- Built reusable `ProductImageGallery` (multi-image thumbnails, arrows, swipe, keyboard support, hidden controls on single images, accessible fullscreen zoom `Dialog`), `VariantSelector` (covering `250 g`, `500 g`, `1 kg`, `5 kg`, `200 ml`, `500 ml`, `1 L`, piece counts, multipacks, and disabled out-of-stock variants with `?variant=` URL validation), `WeightedQuantitySelector`, and `ProductInfoAccordions`.
- Implemented responsive `ProductQuickView` (centered `Dialog` on desktop, bottom `Sheet` on mobile) sharing `ProductPurchaseControls` and `ProductCard` Quick View triggers, plus variant-specific `productId:variantId` cart lines (`removeCartItem` included), wishlist sync, Web Share/clipboard copy fallback, deterministic `getRelatedProducts`, and local bounded `RecentlyViewedSection`.

## Phase B3.3 — Catalog Browsing, Search & Filters (`584a390`)

- Implemented functional catalog routes in `apps/storefront` (`/categories`, `/category/[slug]`, `/brands`, `/brand/[slug]`, `/offers`, `/search`, and `/api/catalog/suggestions`) backed by pure query, filter, sort, and pagination helpers (`queryCatalogProducts`, `parseCatalogSearchParams`, `buildCatalogSearchQueryString`) and `force-dynamic` runtime gating.
- Extended the `50`-product / `12`-category / `8`-brand demo catalog with nested subcategories, bilingual category descriptions, synthetic SKUs/barcodes, Hindi/Hinglish aliases (`doodh`/`दूध`, `aloo`/`आलू`, `tamatar`/`टमाटर`, `chawal`/`चावल`, `atta`/`आटा`, `chini`/`चीनी`, `pyaz`/`प्याज`), and configured popular starter presets (`DEMO_POPULAR_SEARCHES`).
- Added pure search matching and deterministic relevance ranking (`normalizeSearchText` with Devanagari nukta normalization, `scoreProductMatch`, `scoreCategoryMatch`, `scoreBrandMatch`, `buildSearchSuggestions`) and upgraded `SearchBar` to an accessible ARIA `combobox` with ~250ms debounced suggestions, `AbortController`/sequence stale-result protection, recent searches history, keyboard navigation, and click-outside dismissal.
- Built reusable catalog UI (`CatalogLayout`, `CategorySidebar`, `CatalogFilters`, `MobileFilterSheet`, `ActiveFilters`, `SortControl`, `CatalogToolbar`, `ProductGrid`, `CatalogPagination` with URL-synced `Load more` (`24`/page) and crawlable links, `CatalogEmptyState`) synchronized with existing `ProductCard` and Zustand demo cart/wishlist state.

## Phase B3.2 — Dynamic Storefront Homepage (`64dd7db`)

- Implemented configuration-driven Storefront homepage architecture (`HomepageRenderer`, `validateHomepageConfig`, `validateHomepageSections`) supporting `10` section types (`hero_carousel`, `promo_banner`, `category_grid`, `daily_deals`, `product_collection`, `best_sellers`, `buy_again`, `brand_collection`, `recommendations`, `merchant_benefits`).
- Built reusable storefront components (`HeroCarousel`, `CategoryGrid`, `CategoryCard`, `ProductCard`, `ProductCollectionSection`, `ProductCollectionSkeleton`, `BrandCollection`, `MerchantBenefitsSection`, `PromoBannerSection`, `CartContents`).
- Added typed catalog/homepage models (`Product`, `ProductVariant`, `ProductPricing` in integer paise, `Category`, `Brand`, `MerchandisingCollection`), temporary adapter (`getStorefrontHomepageData`, `isDemoCatalogAllowed`), `50` demonstration grocery products, and `39` local PNG demo assets under `apps/storefront/public/images/demo/`.
- Extended `@okmart/ui` icon exports (`Heart`, `Minus`, `Plus`, `Pause`, `Play`, `RotateCcw`, `ShieldCheck`, `Sparkles`, `Trash2`), enabled Next.js `avif`/`webp` image formats, and added local-only cart item steppers/reset and wishlist toggle actions in Zustand without inventory reservation or checkout.

## Phase B3.1 — Storefront Shell & Navigation (`91c1966`)

- Implemented permanent responsive Storefront shell (`StorefrontShell`, `AnnouncementBar`, `DesktopHeader`, `MobileHeader`, `MobileBottomNav`, `SearchBar`, `LocationSelector`, `CartDrawer`, `LanguageToggle`, `SiteFooter`, `PlaceholderPage`).
- Added temporary configuration adapter (`getStorefrontShellConfig`), English/Hindi dictionary (`en`/`hi`), and Zustand client state (`zustand@5.1.0`) in `apps/storefront`.
- Scaffolded non-indexed B3.1 storefront route foundations (`/categories`, `/category/[slug]`, `/brands`, `/brand/[slug]`, `/offers`, `/search`, `/product/[slug]`, `/cart`, `/account`, `/login`, and legal/support routes).

## Phase B2.10 — Final Development Setup Verification (`8d66e8a`)

- Added final foundation summary ([docs/setup-completion.md](./docs/setup-completion.md)) and Phase B3 (`B3.1`–`B3.11`) frontend implementation roadmap ([docs/development-roadmap.md](./docs/development-roadmap.md)).
- Completed sequential Storefront (`3000`) and Admin (`3001`) dev smoke checks and updated project status.

## Phase B2.9 — Development Baseline & AI Agent Rules (`534d6d4`)

- Established Development Baseline v3.0 public documentation (`docs/project-overview.md`, `docs/architecture.md`, `docs/development-roadmap.md`, `docs/development-workflow.md`, `docs/coding-standards.md`, `docs/security-guidelines.md`, `docs/decision-log.md`, `docs/project-status.md`).
- Added root repository policies (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`) and AI agent instructions (`AGENTS.md`, `CLAUDE.md`, `.agent/rules/`).
- Protected `docs/planning/` in `.gitignore` while preserving `docs/planning/.gitkeep`.

## Phase B2.8 — Code Quality, Testing & CI (`4633962`, `9327376`)

- Added shared ESLint flat config (`eslint.base.mjs`), Prettier, EditorConfig, Vitest + V8 coverage (`15` unit tests, `99.24%` line coverage on pure theme/config/utility modules), Playwright Chromium + `@axe-core/playwright` (`6` E2E tests, `8` zero-violation axe scans), and GitHub Actions CI (`.github/workflows/ci.yml`).
- Hardened Linux CI E2E process-group cleanup and focus restoration assertions (`9327376`).

## Phase B2.7 — Typed Environment Configuration & Secret Boundaries (`3a96d3a`)

- Initialized `@okmart/config` with Zod validation, `server-only` import protection, browser-safe `@okmart/config/public`, lazy server service schemas, app `.env.example` templates, and `docs/environment-configuration.md`.

## Phase B2.6 — Shared UI & Design System (`d7df87a`)

- Initialized `@okmart/ui` with Modern Emerald light/dark tokens, locally bundled Inter + Noto Sans Devanagari fonts, validated white-label theme config, accessible Radix/shadcn-style component library, `/dev-preview` routes, and `docs/design-system.md`.

## Phase B2.5 — Next.js Applications Setup (`a5f03b1`)

- Scaffolded `@okmart/storefront` (port `3000`) and `@okmart/admin` (port `3001`) using Next.js `16.5.3` App Router, React `19.3.1`, TypeScript `5.9.3`, and Tailwind CSS `4.3.5`.

## Phase B2.4 — Monorepo Initialization (`c8f94b9`)

- Initialized `pnpm` workspace and Turborepo `2.11.17` structure (`apps/*`, `packages/*`, `docs/`, `scripts/`, `tests/`).

## Phase B2.3 — GitHub Repository Setup (`5b6ba58`)

- Connected dedicated repository (`main`), added `.gitignore`, `.gitattributes`, and initial `README.md`.
