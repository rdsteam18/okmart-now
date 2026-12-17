# OKmart Now — Coding Standards & UI/UX Baseline

## 1. TypeScript & Module Discipline

- Enforce `"strict": true` across all apps and packages; avoid `any` (`@typescript-eslint/no-explicit-any: "error"`).
- Use `import type` for type-only imports (`@typescript-eslint/consistent-type-imports`).
- Keep unused imports/variables, `debugger`, and stray `console.log` out of source code (`no-console` allows `warn` and `error` only).
- Place shared logic in `@okmart/*` packages rather than duplicating code across `apps/storefront` and `apps/admin`.

## 2. Server vs Client Boundaries

- Default to React Server Components in Next.js App Router; add `"use client"` only where browser state, events, or DOM primitives are required.
- Never import `@okmart/config/server` or server-only modules into shared UI components or Client Components.
- Access public build-time variables only through `@okmart/config/public` using statically analyzable `NEXT_PUBLIC_*` reads.

## 3. Formatting & Line Endings

- Prettier (`.prettierrc`): 2 spaces, double quotes, semicolons, trailing commas, `printWidth: 80`, LF endings.
- `.editorconfig` and `.gitattributes`: UTF-8, LF for source files, CRLF preserved for `.ps1`, `.cmd`, and `.bat` scripts.

## 4. UI/UX Design Baseline

- **Theme System:** Modern Emerald (`#047857` light primary, `#6EE7B7` dark primary accent, `#FBBF24` secondary, `#F0FDF9` / `#FFFFFF` / `#18251F` light, `#101816` / `#1C2824` / `#F1F5F3` dark, `12px` default radius).
- **Typography:** Bundled `Inter` (English) and `Noto Sans Devanagari` (Hindi) with system fallbacks and `tabular-nums` for prices and metrics.
- **Themes & Branding:** Light, Dark, and System modes with independent Storefront and Admin persistence; dynamic merchant branding (note: the approved final logo is still pending owner approval—do not invent a final logo).
- **Responsive & Accessible UX:** Mobile-first layouts, `44px` minimum primary mobile touch targets, keyboard navigation, visible focus rings, `prefers-reduced-motion` support, semantic HTML, and automated `axe-core` checks.
- **Approved Layout Patterns:**
  - **Storefront:** Customer mobile bottom navigation, sticky search & cart, category sidebar & product grid, dedicated product details & quick view, desktop cart drawer & mobile cart page, desktop single-page & mobile step-based checkout, manual coupon entry, unified auth experience.
  - **Admin:** Shopify-inspired minimal layout, fixed desktop sidebar & mobile drawer, table & Kanban order views, customizable dashboard widgets, English & Hindi admin support, theme preview/publish/rollback, drag-and-drop homepage builder.
