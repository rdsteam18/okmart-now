# OKmart Now — Testing & Code Quality Guide

Lightweight code quality, unit testing, browser E2E, accessibility checks, and CI pipeline conventions for the OKmart Now monorepo.

## 1. Root Quality Commands

| Command                             | Scope                                           | Notes                                                            |
| ----------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------- |
| `pnpm check`                        | Formatting + ESLint + TypeScript + Unit tests   | Practical local pre-push check (skips heavy builds/browser runs) |
| `pnpm format` / `pnpm format:check` | Prettier (`2` spaces, LF, UTF-8, final newline) | Respects `.prettierignore` and `.gitattributes`                  |
| `pnpm lint`                         | ESLint across all apps and shared packages      | Runs sequentially via `turbo run lint --concurrency=1`           |
| `pnpm typecheck`                    | Strict `tsc --noEmit` across workspace          | Runs sequentially via `turbo run typecheck --concurrency=1`      |
| `pnpm test`                         | Vitest unit tests + workspace `test` tasks      | Node environment by default                                      |
| `pnpm test:coverage`                | Vitest with V8 coverage (`coverage/`)           | Reports coverage for implemented pure modules                    |
| `pnpm build`                        | Sequential Next.js production builds            | `pnpm build:storefront` / `pnpm build:admin`                     |
| `pnpm test:e2e`                     | Playwright Chromium + `@axe-core/playwright`    | Runs 1 worker sequentially on ports `3000` and `3001`            |

## 2. Shared ESLint & Formatting Conventions

- Root `eslint.base.mjs` exports `nextAppSharedConfig` (extended by `apps/storefront` and `apps/admin`) and `createPackageEslintConfig()` (used by `packages/ui` and `packages/config`).
- Enforces unused-variable/import checks, `no-explicit-any`, `no-debugger`, `no-console` warnings (allowing `warn`/`error`), React Hooks rules, `jsx-a11y` accessibility checks, and server/client import boundary rules.
- Expensive project-wide type-aware lint rules are intentionally avoided to keep editing responsive on an 8 GB RAM dual-core laptop.
- `.editorconfig` and `.prettierrc` standardize UTF-8, 2-space indentation, LF for source files, and CRLF preservation for Windows `.ps1`/`.cmd`/`.bat` scripts.

## 3. Unit Testing & Coverage (Vitest)

- Configured in `vitest.config.ts` using the Node environment and V8 coverage provider (`@vitest/coverage-v8`).
- Unit tests live in `tests/unit/` and cover:
  - `@okmart/ui` theme validation, color/URL/radius sanitization, accessible foreground contrast, independent app storage keys, and `cn()`.
  - `@okmart/config` public URL validation, optional future service status reporting, incomplete credential rejection, and sanitized non-leaking errors.
- Coverage targets pure theme/config/utility modules rather than imposing arbitrary global thresholds on unimplemented packages or declarative UI wrappers.

## 4. Browser E2E & Accessibility Testing (Playwright + axe-core)

- Configured in `playwright.config.ts` with `workers: 1`, `fullyParallel: false`, failure screenshots, and failure traces.
- Uses Playwright-managed Chromium (`pnpm exec playwright install chromium`) and starts/stops one controlled Next.js server at a time (`3000` for Storefront, `3001` for Admin) without terminating unrelated external processes if a port is occupied.
- `tests/e2e/` verifies:
  - Storefront & Admin homepages and `/dev-preview` routes
  - Light, dark, and system theme switching, reload persistence, and independent storage keys
  - Dialog/Sheet interactions, `Escape` and `Tab` focus handling, form controls, toast feedback, and `375px` mobile layout without horizontal overflow
  - Production route protection (`next start` returns HTTP `404` for `/dev-preview`)
  - Automated `@axe-core/playwright` (`wcag2a`, `wcag2aa`) checks in light and dark modes
- **Limitation:** Automated `axe-core` catches programmatic issues (contrast, labels, ARIA, landmarks, heading order) but does **not** certify full WCAG 2.2 AA compliance; manual screen-reader and assistive-technology audits remain necessary for production releases.

## 5. GitHub Actions CI

- Defined in `.github/workflows/ci.yml`, triggered on `push` and `pull_request` to `main` (`permissions: contents: read`, `cancel-in-progress: true`).
- Third-party actions are pinned to immutable commit SHAs.
- Runs frozen install, `format:check`, `lint`, `typecheck`, `test:coverage`, sequential builds (`build:storefront`, `build:admin`), Playwright Chromium setup, and `test:e2e` without requiring external DB/auth/payment credentials.
- Failure artifacts (`playwright-report/`, `test-results/`) upload for 5 days with no secrets.
- **Note:** GitHub Actions availability and runner minute limits depend on repository and GitHub account settings.

## 6. Lightweight Local Workflow & Fast Development Mode (8 GB RAM)

- Day-to-day checks: run `pnpm check` (fast, no browser or full Next.js build).
- During phase work, run only targeted unit/Playwright tests and **one** affected-app production build (`pnpm build:storefront` or `pnpm build:admin`), capturing at most `2–3` representative screenshots outside the repository. Full cross-app frontend regression runs are reserved for `B3.11` and major integration milestones.
