---
description: Mandatory security, privacy, authentication, secret handling, and CSP rules
trigger: always_on
---

# Security Rules — OKmart Now

- Enforce authentication, role-based access, granular staff permissions, and input validation on the server; never rely on client state or `NEXT_PUBLIC_*` values for authorization.
- Maintain separate Admin and Customer session boundaries, Admin MFA, and reauthentication for high-risk actions.
- Keep pricing, discounts, totals, and stock reservation server-authoritative; require webhook signature verification, rate limiting, and audit logging.
- Encrypt merchant-managed integration credentials at rest using server-only `APP_ENCRYPTION_KEY`; never log or return secrets in errors or client payloads.
- Security controls must never be disableable through merchant feature flags.
- Treat manual UPI references as unverified until actually verified; prefer original-method refunds where supported.
- Never implement destructive license enforcement or remotely delete merchant data.
- Maintain safe user-facing errors, PostgreSQL RLS with separate runtime/migration roles, and production CSP (including future CSP compatibility for pre-hydration `ThemeScript`).
