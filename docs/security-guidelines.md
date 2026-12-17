# OKmart Now — Security & Privacy Guidelines

Mandatory security and privacy rules governing implementation across all phases of **OKmart Now**.

## 1. Authentication, Sessions & Access Control

- Enforce authentication, role-based access control (RBAC), and granular staff permissions strictly server-side.
- Maintain **separate Admin and Customer session boundaries**.
- Require **Admin MFA** and explicit **reauthentication** before high-risk operations (e.g., credential rotation, destructive/financial admin actions, permission changes).
- Never use client state or `NEXT_PUBLIC_*` variables as authorization controls.

## 2. Database, Isolation & Privileges

- Each merchant uses an independent Neon PostgreSQL database—never a shared multi-tenant SaaS database.
- Enforce **PostgreSQL Row-Level Security (RLS)** where applicable.
- Separate **restricted runtime database roles** from elevated **migration privileges**.

## 3. Commerce, Pricing & Payment Integrity

- **Server-Side Input Validation:** Validate all inputs with Zod at API and server-action boundaries.
- **Server-Authoritative Pricing:** Compute prices, taxes/GST, discounts, delivery fees, and totals strictly on the server.
- **Atomic Stock Reservation & Idempotency:** Perform stock reservations atomically inside database transactions and enforce idempotent order/payment operations.
- **Payments & Refunds:**
  - Verify all Razorpay and external payment webhooks with cryptographic signature verification.
  - Treat manual UPI references as **unverified** until verified by an authorized process—reference strings alone are not proof of payment.
  - Prefer refunding to the **original payment method** where supported.
- **Non-Destructive Licensing:** Never implement destructive license enforcement or remotely delete merchant data.

## 4. Secrets, Encryption & Feature Flag Invariants

- Protect infrastructure secrets via `@okmart/config/server` (`import "server-only"`) and never log or return secret values in errors (`ConfigValidationError` strips raw inputs).
- Encrypt merchant-managed integration credentials at rest using server-only `APP_ENCRYPTION_KEY` and decrypt only server-side.
- **Security controls must never be disableable through merchant feature flags.**

## 5. Application Hardening, Privacy & PWAs

- Apply **rate limiting**, **audit logs** for sensitive mutations, **privacy-aware fraud prevention**, and **safe user-facing error messages** (no stack traces or internal SQL/secret leaks).
- Support **customer data export and deletion workflows** and documented **backup and recovery procedures**.
- Enforce a strict **production Content Security Policy (CSP)**; updating the pre-hydration `ThemeScript` for strict CSP compatibility (e.g., nonce/hash support) is a mandatory pre-production requirement.
- **PWA Caching Rules:** Offline browsing and non-sensitive cart persistence are permitted; **never** cache sensitive admin, authentication, or payment data in PWA caches, and **never** allow offline checkout or payment processing.
