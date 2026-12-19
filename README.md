# OKmart Now

[Store operations and setup](docs/merchant-operations.md) · Feature switches, delivery partners, live location and POS stock imports.

White-label quick-commerce platform developed by **DJP TECH**.

## Overview & Architecture

- **Baseline:** Development Baseline v3.0 ([docs/project-overview.md](./docs/project-overview.md), [docs/architecture.md](./docs/architecture.md))
- **Type:** Turborepo monorepo (`pnpm` workspace)
- **Structure:** Two separately deployable applications (**Customer PWA** on `okmartnow.com` and **Admin PWA** on `admin.okmartnow.com`) with shared `@okmart/*` packages and independent database/infrastructure per merchant
- **Scope Note:** Grocery commerce platform only (not a counter POS system); external POS integration is planned for V2
- **License:** Proprietary — All rights reserved ([LICENSE](./LICENSE); public repository visibility does not grant an open-source license)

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
  config/              # Typed public & server-only env validation (@okmart/config)
    src/public.ts      # Browser-safe NEXT_PUBLIC_* validation
    src/server.ts      # Server-only lazy service schemas (Zod + server-only)
    src/schema.ts      # Sanitized validation schemas
    src/defaults.ts    # App defaults & merchant-settings boundary constants
  domain/
  db/
  integrations/
  i18n/
  security/
  utils/
docs/
  project-overview.md          # Development Baseline v3.0 scope & vision
  architecture.md              # System architecture & installed vs planned stack
  development-roadmap.md       # B2–B5 & V1/V2/V3 phases
  development-workflow.md      # Local setup, commands & low-RAM workflow
  coding-standards.md          # TypeScript, React & UI/UX baseline
  security-guidelines.md       # Mandatory security & privacy controls
  design-system.md             # Shared UI & design system guide
  environment-configuration.md # Environment variables & secret boundaries guide
  testing-and-quality.md       # Code quality, testing, accessibility & CI guide
  decision-log.md              # Approved architectural decisions & statuses
  project-status.md            # Verified phase status & test evidence
  setup-completion.md          # Phase B2 completion report & B3 readiness
  planning/                    # Git-ignored private planning folder (.gitkeep only)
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
import {
  STOREFRONT_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
} from "@okmart/ui";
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
pnpm check             # Formatting + ESLint + TypeScript + Unit tests
pnpm format:check
pnpm format
pnpm build:storefront
pnpm build:admin
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm test:e2e          # Sequential Playwright Chromium + axe-core checks
```

## Environment Configuration (`@okmart/config`)

- **Guide:** See [docs/environment-configuration.md](./docs/environment-configuration.md)
- **Templates:** Copy [apps/storefront/.env.example](./apps/storefront/.env.example) → `.env.local` and [apps/admin/.env.example](./apps/admin/.env.example) → `.env.local` for local overrides (apps build and run without external credentials in the current phase).
- **Boundaries:** Use `@okmart/config/public` in browser/shared code and `@okmart/config/server` strictly in server-only modules.

## Quality & CI (`docs/testing-and-quality.md`)

- **Guide:** See [docs/testing-and-quality.md](./docs/testing-and-quality.md)
- **CI:** [.github/workflows/ci.yml](./.github/workflows/ci.yml) runs formatting, ESLint, TypeScript, Vitest + V8 coverage, sequential production builds, and Playwright + `axe-core` checks on `main` pushes and PRs.

## Governance & AI Agent Instructions

- **Repository Policies:** [CONTRIBUTING.md](./CONTRIBUTING.md), [SECURITY.md](./SECURITY.md), [CHANGELOG.md](./CHANGELOG.md), [LICENSE](./LICENSE)
- **AI Agent Rules:** [AGENTS.md](./AGENTS.md), [CLAUDE.md](./CLAUDE.md), and [.agent/rules/](./.agent/rules/)

## Development Status

- **Current Phase:** B3.11 — Complete V1 Customer Storefront (`B3.1`–`B3.7`), Admin Panel (`B3.8`–`B3.10`), `@okmart/domain` shared contracts, and Customer/Admin PWAs (`B3.11`) implemented & locally verified (see [docs/project-status.md](./docs/project-status.md))
- **Next:** Phase B4 — Core Backend (`@okmart/db` Neon + Drizzle ORM), Better Auth, V1 APIs, and live commerce integration ([docs/backend-integration-readiness.md](./docs/backend-integration-readiness.md))
