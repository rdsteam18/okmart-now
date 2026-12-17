# OKmart Now — Project Overview (Development Baseline v3.0)

**OKmart Now** is a white-label quick-commerce grocery platform developed by **DJP TECH**.

> **Baseline Note:** Full confidential planning source documents (`00-READ-ME`, `01-SRS`, `02-PRD`, `03-TRD`, `04-sitemap`, `05-flows`, `06-wireframes`, `07-db`, `08-api`, `09-design`, `10-CLAUDE`) are not stored in this public repository; this baseline reflects the owner-confirmed Development Baseline v3.0 requirements and verified repository state.

## 1. Core Architecture Model

- **Deployment Model:** Independent deployment and independent database/infrastructure per merchant—**no shared multi-tenant SaaS database**.
- **Applications:**
  - **Customer Storefront** (`apps/storefront`, local port `3000`, target `okmartnow.com`) — mobile-first installable customer PWA.
  - **Admin Panel** (`apps/admin`, local port `3001`, target `admin.okmartnow.com`) — Shopify-inspired minimal merchant management PWA.
- **Languages:** English and Hindi (`Inter` and `Noto Sans Devanagari`).

## 2. Critical POS Scope Restriction

OKmart Now is strictly a **grocery commerce platform**, **not** a counter POS system.

- **Explicitly Out of Scope:** Walk-in counter billing, cash register software, counter POS terminals, thermal counter billing systems, and full accounting software.
- **Supported Inventory Modes:**
  1. **Independent Online Inventory (V1):** Full online inventory, stock reservation, and stock movement history for merchants without an external POS.
  2. **External POS-Connected Inventory (V2):** Integration bridge where the merchant's external POS remains the authoritative stock source (implemented only against documented vendor capabilities—never invented APIs or unverified real-time/zero-overselling guarantees).

## 3. Product Scope & Release Boundaries

### V1 — Complete Grocery Commerce

- Dynamic storefront and homepage with customizable branding and drag-and-drop homepage builder.
- Categories, brands, products, variants, and barcode support.
- Search suggestions, typo tolerance, and Hinglish search (`PostgreSQL FTS` + `pg_trgm`).
- Cart (desktop drawer + mobile page), wishlist, buy again, coupons, offers, and daily deals.
- Checkout (desktop single-page + mobile step-based) with manual coupon entry.
- Authentication: Google, mobile OTP, email, email OTP, and password support, plus customer accounts and addresses.
- Payments: COD, manual UPI QR (requiring verification), Razorpay, and approved Khata credit.
- Order management and tracking; delivery zones, serviceability, fees, slots, and pickup.
- Online inventory, atomic stock reservation, stock movement history, optional batch/expiry tracking, and manual picking with optional batch selection.
- Suppliers, purchase entries, optional expenses, GST and non-GST online invoices.
- Cancellation, returns, refunds (preferring original payment method where supported), and substitution approval.
- Admin dashboard (customizable widgets, table + Kanban order views), reports, staff permissions, dynamic theme preview/publish/rollback, white-label onboarding, feature flags/module config, security, privacy, accessibility, SEO, and installable customer + admin PWAs.

### V2 — Advanced Commerce & Integrations

- GoFrugal integration and universal external POS integration bridge (CSV, Excel, REST, webhook).
- WhatsApp, email, SMS, and push notifications _(kept separate from V1 authentication and transactional invoice email requirements)_.
- Parchi photo ordering, abandoned cart reminders, subscriptions, reviews/feedback.
- Advanced marketing, analytics, customer support/chatbot, licensing/version management, isolated demo data, and advanced search optimization.

### V3 — Advanced Quick Commerce

- Rider application, live GPS tracking and ETA, delivery route optimization.
- Multi-branch support within a merchant deployment and dark-store routing.
- Wallet, loyalty, referrals, and advanced infrastructure scaling.
