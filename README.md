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
  storefront/          # Customer-facing Next.js PWA (Port 3000, okmartnow.com)
    src/app/           # App Router layout, globals.css, page.tsx
    src/components/
    src/lib/
    public/
  admin/               # Merchant admin Next.js PWA (Port 3001, admin.okmartnow.com)
    src/app/           # App Router layout, globals.css, page.tsx
    src/components/
    src/lib/
    public/
packages/              # Shared internal packages (@okmart/*)
  ui/                  # Shared Modern Emerald design system (@okmart/ui)
    src/components/    # Accessible Radix / shadcn-style UI primitives
    src/theme/         # Validated white-label theme config & ThemeProvider
    src/styles/        # Design tokens (tokens.css) & bundled fonts (fonts.css)
    src/lib/           # cn() utility
  domain/
  db/
  config/
  integrations/
  i18n/
  security/
  utils/
docs/
  design-system.md     # Shared UI & design system guide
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

## Installed Foundation Versions

- **Next.js:** `16.5.3` (App Router + Turbopack dev)
- **React / React DOM:** `19.3.1`
- **TypeScript:** `5.9.3` (strict mode)
- **Tailwind CSS:** `4.3.5` (`@tailwindcss/postcss`)
- **ESLint:** `9.39.5` (`eslint-config-next@16.5.3`)
- **Turborepo / pnpm / Node.js:** `2.11.17` / `10.34.10` / `v24.21.0`

## Shared Design System (`@okmart/ui`)

- **Guide:** See [docs/design-system.md](./docs/design-system.md)
- **Token Conventions:** Modern Emerald CSS custom properties (`--okmart-bg`, `--okmart-surface`, `--okmart-fg`, `--okmart-primary`, `--okmart-secondary`, semantic status, `12px` default radius) mapped to Tailwind CSS v4 `@theme inline`
- **Fonts:** Locally bundled `@fontsource-variable/inter` and `@fontsource/noto-sans-devanagari` (no build-time external font downloads)
- **Component Import Example:**

```tsx
import { Button, Card, CardHeader, CardTitle, ThemeToggle } from "@okmart/ui";
```

- **Theme Configuration Example:**

```tsx
import { STOREFRONT_THEME_CONFIG, ThemeProvider, ThemeScript } from "@okmart/ui";
```

- **Local Component Preview (Development Only):**
  - Storefront: `pnpm dev:storefront` → `http://localhost:3000/dev-preview`
  - Admin: `pnpm dev:admin` → `http://localhost:3001/dev-preview`
  - Returns HTTP `404` in production builds.

## Setup & Commands

```powershell
pnpm install

# Local development (Turbopack)
pnpm dev:storefront    # http://localhost:3000
pnpm dev:admin         # http://localhost:3001
pnpm dev               # Concurrent dev (capped at 2)

# Sequential production builds & checks
pnpm build:storefront
pnpm build:admin
pnpm build
pnpm lint
pnpm typecheck
```

## Development Status

- **Current Phase:** B2.6 — Shared UI and white-label design system (`@okmart/ui`) integrated across Storefront and Admin
- **Next:** Core domain/data packages and feature implementation in subsequent phases
