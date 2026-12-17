---
description: Backend API, Neon PostgreSQL, Drizzle ORM, inventory modes, and merchant settings boundaries
trigger: model_decision
---

# Backend Rules — OKmart Now

- Do not install or initialize backend services (Neon, Drizzle, Better Auth, Cloudinary, Razorpay) outside their authorized phase.
- Keep infrastructure config in environment variables via `@okmart/config/server` (`import "server-only"`) and merchant business settings in validated database-backed records.
- Implement shared business rules in `@okmart/domain` and database schemas in `@okmart/db`; never duplicate business logic across apps or route handlers.
- Support versioned REST APIs, Zod runtime validation, atomic stock reservation, idempotent order/payment operations, and PostgreSQL-backed background jobs.
- Support both approved inventory modes: independent online inventory (V1) and external POS-connected authoritative inventory (V2), without inventing vendor API endpoints or promising unverified zero-overselling guarantees.
- Keep V1 transactional email/auth requirements separate from advanced V2 marketing/notification workflows.
