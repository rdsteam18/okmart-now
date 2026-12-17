# OKmart Now

White-label quick-commerce platform developed by **DJP TECH**.

## Overview & Architecture

- **Type:** Turborepo monorepo (`pnpm` workspace)
- **Structure:** Two separately deployable applications (**Customer PWA** and **Admin PWA**) with shared packages and independent infrastructure per merchant
- **Scope Note:** External POS integration is planned for V2; no counter POS system is included
- **License:** Proprietary — All rights reserved (Copyright © 2026 DJP TECH; public repository visibility does not grant an open-source license)

## Approved Technology Stack

- **Framework & Language:** Next.js App Router, TypeScript
- **UI & Styling:** Tailwind CSS, shadcn/ui
- **Database & ORM:** Neon PostgreSQL, Drizzle ORM, Drizzle Kit, PostgreSQL FTS and `pg_trgm`
- **Authentication & Validation:** Better Auth, Zod
- **State & Data Fetching:** Zustand, TanStack Query
- **Media & Payments:** Cloudinary, Razorpay
- **Tooling & Monorepo:** Node.js v24.21.0, pnpm 10.34.10, Turborepo
- **Testing & Accessibility:** Vitest, Playwright, `axe-core`
- **CI/CD & Hosting:** GitHub Actions, Vercel

## Monorepo Structure

```text
apps/
  storefront/          # Customer-facing Next.js PWA
  admin/               # Merchant admin Next.js PWA
packages/              # Shared internal packages (@okmart/*)
  ui/
  domain/
  db/
  config/
  integrations/
  i18n/
  security/
  utils/
docs/
  planning/
  deployment/
scripts/
  setup/
  backup/
tests/
  unit/
  integration/
  e2e/
```

## Setup & Commands

```powershell
pnpm install
pnpm exec turbo --version
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm test
```

## Development Status

- **Current Phase:** B2.4 — pnpm + Turborepo monorepo foundation initialized
- **Next:** Application scaffolding, shared package setup, and planning documentation integration in subsequent phases
