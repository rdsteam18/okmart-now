# OKmart Now — Backend Integration Readiness (Phase B4 Handoff)

Prepared at completion of **Phase B3.11** (Final Frontend Integration & Quality Review). This document defines exact boundaries and the integration sequence to connect `apps/storefront` (`3000`) and `apps/admin` (`3001`) to Neon PostgreSQL, Drizzle ORM, Better Auth, Cloudinary, and Razorpay in Phase B4 without rewriting UI views.

---

## 1. Shared Domain Contracts (`@okmart/domain`)

`packages/domain` serves as the canonical contract and pure helper layer shared between Storefront and Admin:

- **Localization & Currency:** `OkmartLocale` (`"en" | "hi"`), `LocalizedText`, `getLocalizedText()`, `formatInrFromPaise()` (integer paise only; Asia/Kolkata merchant timezone default).
- **Order & Payment Status Normalization:** `CanonicalOrderStatus` and `CanonicalPaymentStatus` unify Storefront (`awaiting_verification`, `paid`) and Admin (`awaiting_payment`, `submitted_utr`, `verified`, `khata_posted`) labels via `normalizeToCanonicalOrderStatus()` and `normalizeToCanonicalPaymentStatus()`.
- **Inventory & Khata Math:** `computeAvailableStock(stockOnHand, stockReserved)`, `computeKhataAvailablePaise(creditLimitPaise, outstandingPaise)`, `InventoryMode` (`"independent" | "external_pos"`), `SaleType` (`"packaged" | "weighted"`).
- **Merchandising & Settings:** `CanonicalHomepageSectionType` (10 supported types), `StoreOperatingStatus`, `FulfillmentMethod`, `PaymentMethodId`, `SubstitutionDecision`, and `mapAdminCouponDiscountKind()`.

---

## 2. Current Demo Adapters & Replacement Sequence

All frontend views read data exclusively through replaceable server-side adapters gated by `NODE_ENV !== "production" || OKMART_ALLOW_DEMO_CATALOG === "true"`:

| Adapter File                                                                                                | Frontend Consumers                                                                                                                          | B4 Replacement Target                                                             |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `apps/storefront/src/lib/adapters/*` (`homepage`, `catalog`, `product`, `checkout`, `auth`, `orders-khata`) | Homepage, PLPs, PDP/Quick View, Cart/Checkout, Auth/Account, Orders/Wishlist/Khata                                                          | Drizzle read queries + `/api/v1/*` + Better Auth `/api/auth/*`                    |
| `apps/storefront/src/lib/config/storefront-config.ts`                                                       | Storefront shell navigation, announcement, theme, operating flags                                                                           | Merchant settings table (`store_settings`, `theme_versions`, `homepage_sections`) |
| `apps/admin/src/lib/adapters/admin-adapter.ts`                                                              | Dashboard KPIs, trends, alerts, notifications, role definitions                                                                             | Aggregated SQL analytics + RBAC permission claims                                 |
| `apps/admin/src/lib/adapters/ops-adapter.ts`                                                                | Products, categories, brands, inventory ledger, orders, payments, returns, customers, Khata                                                 | Transactional REST/Server mutations over Neon PostgreSQL                          |
| `apps/admin/src/lib/adapters/config-adapter.ts`                                                             | Store settings, branding history, homepage builder, coupons, delivery, purchases, expenses, reports, modules, staff, security, integrations | Validated DB tables + encrypted integration credentials (`APP_ENCRYPTION_KEY`)    |

- **Recommended B4 Connection Sequence:**

1. Provision `@okmart/db` (Neon serverless driver, Drizzle schema, separate migration vs runtime RLS roles) + seed merchant bootstrap.
2. Mark `apps/storefront/src/app/page.tsx` `force-dynamic` (or configure on-demand ISR revalidation) so live Neon homepage/storefront data is not frozen at static build time.
3. Implement `@okmart/security` (encryption via `APP_ENCRYPTION_KEY`, audit logger, rate limiter, input sanitizers, open-redirect checks).
4. Wire Better Auth (`/api/auth/*`) enforcing strict separation between Customer sessions (`okmartnow.com`) and Admin + Mandatory MFA sessions (`admin.okmartnow.com`).
5. Replace Storefront read adapters (catalog FTS + `pg_trgm` + Hinglish aliases, homepage sections, store settings/branding) and Admin CRUD adapters in dependency order: Catalog/Inventory → Cart Quote & Order Placement → Payments/UPI/Razorpay/Refunds → Returns/Substitutions/Khata → Reports/Security/Staff.

---

## 3. Core Database Entities Required (`@okmart/db`)

- **Merchant & Governance:** `store_settings`, `operating_hours`, `holidays`, `feature_modules`, `theme_configs`, `theme_versions`, `homepage_sections`, `homepage_versions`, `promotional_banners`, `merchant_integrations` (encrypted credentials), `staff_members`, `staff_roles`, `admin_audit_logs`, `admin_sessions`.
- **Catalog & Procurement:** `categories`, `brands`, `products`, `product_variants`, `product_images`, `product_batches`, `suppliers`, `purchase_entries`, `purchase_items`, `operational_expenses`.
- **Inventory Ledger:** `inventory_levels` (on-hand, reserved, low-stock threshold) and append-only `inventory_ledger_entries`.
- **Commerce & Customers:** `customers`, `customer_addresses`, `wishlists`, `coupons`, `coupon_redemptions`, `delivery_zones`, `delivery_slots`, `orders`, `order_items` (immutable historical price/name snapshots), `order_events`, `order_substitutions`, `return_requests`.
- **Payments & Khata:** `payments`, `payment_attempts`, `refunds`, `khata_accounts`, `khata_transactions` (append-only credit ledger).
- **Jobs:** PostgreSQL-backed `background_jobs` table (notifications, report generation, cleanup).

---

## 4. Required API & Auth Boundaries

- **Authentication Routes (`/api/auth/*`):** Better Auth endpoints for Email/Password, Email OTP, Mobile OTP (`+91` server rate-limited), Google OAuth, Password Reset, and mandatory Admin 2FA/MFA + recent-auth step-up for high-risk mutations (refunds, Khata limit changes, staff/role changes, restore triggers).
- **Storefront APIs (`/api/v1/*`):**
  - `GET /api/v1/catalog/search`, `/categories`, `/products/[slug]` (public non-sensitive catalog only).
  - `POST /api/v1/checkout/quote` (server-authoritative cart pricing, coupons, weighted estimates, delivery serviceability & fees, stock availability check).
  - `POST /api/v1/orders` (atomic transactional stock reservation + order creation + Khata limit/balance verification or Razorpay order initialization).
  - `GET/POST /api/v1/account/*` (profile, addresses, sessions, orders, cancellations, returns, substitutions, Khata repayment initiation — strictly scoped by verified Customer session).
- **Admin APIs (`/api/v1/admin/*`):**
  - Strictly gated by verified Admin session, MFA claim, active `feature_modules` check, and server-side RBAC permission (`orders:manage`, `payments:verify`, `khata:manage`, `staff:manage`, etc.), writing an immutable `admin_audit_logs` record on every mutation.
  - Webhooks (`/api/v1/webhooks/razorpay`): verified strictly via HMAC `RAZORPAY_WEBHOOK_SECRET`, idempotent replay protection.

---

## 5. Transactional Integrity & Safety Rules

- **Inventory Transactions:** Every order placement atomically reserves stock (`stockOnHand - stockReserved >= qty`) inside a DB transaction (`SELECT ... FOR UPDATE` or optimistic version guard). `inventory_ledger_entries` is strictly append-only. External POS mode (`external_pos`, V2) blocks conflicting manual stock mutations.
- **Order & Payment Independence:** Order lifecycle states (`placed` → `delivered`/`cancelled`) remain separate from payment states (`pending` → `submitted_utr` → `verified` → `refunded`). Manual UPI UTR submissions stay unverified until reconciled.
- **Pricing & Refunds:** Historical order items freeze snapshot prices at purchase time. Weighted adjustments calculate within authorized bounds. Refunds enforce `sum(refunds) <= verifiedPaidPaise`.
- **Khata Ledger:** Append-only positive/negative entries; repayments cannot exceed `outstandingPaise`; credit limit updates cannot drop below `outstandingPaise`.
- **PWA & Caching Safety:** Customer `sw.js` caches static assets + bounded network-first public catalog pages ONLY (`cache-control: no-store` respected); Admin `sw.js` caches static `_next/static` & `/icons` ONLY, never caching HTML, PII, financial reports, or offline mutations.

---

## 6. Outstanding V1 Requirements & Deferred Scopes

- **Pending Backend Implementation (B4):** Neon/Drizzle schemas + RLS, Better Auth Customer & Admin MFA, server-authoritative pricing/GST invoicing, signed Cloudinary uploads, Razorpay & SMS OTP/Email providers, and notification delivery.
- **Native `.xlsx` Workbook Import/Export (V1 Requirement for B4):** Currently CSV import/export with RFC-4180 parsing and formula-injection neutralization (`prefixSafeCsvCell`) is active; genuine native `.xlsx` parsing/generation without unsafe legacy packages remains open for B4 server export/import workers.
- **Pending Security & Compliance Hardening (B5):** Production strict Content Security Policy (CSP) nonce/hash compatibility for pre-hydration `ThemeScript`, manual assistive-technology / screen-reader WCAG 2.2 AA certification audit, final brand logo approval (currently using temporary Emerald PNG/SVG icons), and backup recovery drills.
- **Remote GitHub Actions Failure:** Runs from B2.8 through B3.6 failed at Playwright CI steps; raw job logs remain inaccessible (HTTP `403`) without repository admin credentials (`https://github.com/rdsteam18/okmart-now/actions/runs/50104103252`).
- **Explicitly Deferred (V2 / V3):** GoFrugal & Universal external POS bridges, WhatsApp notifications, push notifications, rider app/GPS routing, and multi-branch fulfillment. No counter POS billing software is included.
