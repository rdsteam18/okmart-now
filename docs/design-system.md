# OKmart Now — Design System Guide

Shared UI package (`@okmart/ui`) built on **Modern Emerald** tokens, bundled open-source typography, and accessible Radix / shadcn-style primitives for `@okmart/storefront` and `@okmart/admin`.

## Package Structure

- `packages/ui/src/styles/tokens.css` — CSS custom properties and Tailwind CSS v4 `@theme inline` tokens
- `packages/ui/src/styles/fonts.css` — Local bundled `@fontsource-variable/inter` and `@fontsource/noto-sans-devanagari`
- `packages/ui/src/theme/` — Typed white-label theme config (`ThemeConfig`), allowlist sanitizer (`resolveThemeConfig`), `ThemeProvider`, `ThemeScript`, and `ThemeToggle`
- `packages/ui/src/components/` — Reusable UI primitives and Lucide icon convention (`icons.tsx`)
- `packages/ui/src/lib/utils.ts` — `cn()` class merge helper

## Design Token Conventions

| Token                | Light     | Dark      | Role                                                        |
| -------------------- | --------- | --------- | ----------------------------------------------------------- |
| `--okmart-bg`        | `#F0FDF9` | `#101816` | Page background                                             |
| `--okmart-surface`   | `#FFFFFF` | `#1C2824` | Card / surface                                              |
| `--okmart-fg`        | `#18251F` | `#F1F5F3` | Primary text                                                |
| `--okmart-primary`   | `#047857` | `#6EE7B7` | Primary brand action                                        |
| `--okmart-secondary` | `#FBBF24` | `#FBBF24` | Secondary highlight (uses dark ink `--okmart-secondary-fg`) |
| `--okmart-radius`    | `12px`    | `12px`    | Default corner radius                                       |

Semantic state tokens cover `--okmart-success*`, `--okmart-warning*`, `--okmart-error*`, `--okmart-info*`, and `--okmart-disabled-*`, plus spacing, typography, shadows, motion durations (`prefers-reduced-motion` aware), and z-index layers.

## Importing Components

```tsx
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  ThemeToggle,
} from "@okmart/ui";
```

Icons are imported from `@okmart/ui` (or `@okmart/ui/icons`):

```tsx
import { Icon, Search } from "@okmart/ui";
```

## White-Label Theme Configuration

Theme properties are validated against an allowlist (`#RRGGBB` colors, numeric radius `0–24`, safe `https://` or relative `/` asset refs, and safe font/mode enums). Storefront and Admin use separate `localStorage` keys (`okmart-storefront-theme` and `okmart-admin-theme`).

```tsx
import {
  STOREFRONT_THEME_CONFIG,
  ThemeProvider,
  ThemeScript,
} from "@okmart/ui";
```

_(Note: Theme configuration is static/local in this phase; database-backed merchant theme editing, publishing, and rollback will be added later.)_

## Local Component Preview

Run either app in development mode and open `/dev-preview` (returns HTTP `404` in production builds):

- Storefront: `pnpm dev:storefront` → `http://localhost:3000/dev-preview`
- Admin: `pnpm dev:admin` → `http://localhost:3001/dev-preview`
