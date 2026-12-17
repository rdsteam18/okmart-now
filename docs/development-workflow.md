# OKmart Now — Development Workflow

## 1. Local Prerequisites

- **Node.js:** `24.21.0` (`C:\Users\DELL\Programs\node-v24.21.0-win-x64` prioritized in workspace terminal settings)
- **Package Manager:** `pnpm@10.34.10` exclusively (single root `pnpm-lock.yaml`)
- **IDE:** Google Antigravity with workspace-local `.vscode/settings.json` (ignored by Git)

## 2. Standard Commands

```powershell
# Lightweight pre-commit quality gate (recommended for day-to-day checks)
pnpm check              # format:check + lint + typecheck + vitest unit tests

# Individual tasks
pnpm format             # Auto-format matched files with Prettier
pnpm format:check       # Verify Prettier formatting
pnpm lint               # Sequential ESLint across all workspace packages
pnpm typecheck          # Sequential strict TypeScript checks
pnpm test               # Vitest unit tests + workspace test tasks
pnpm test:coverage      # Vitest V8 coverage report
pnpm test:e2e           # Sequential Playwright Chromium + axe-core suite (1 worker)

# Applications (Turbopack dev)
pnpm dev:storefront     # http://localhost:3000
pnpm dev:admin          # http://localhost:3001
pnpm build:storefront   # Sequential production build (storefront)
pnpm build:admin        # Sequential production build (admin)
```

## 3. Low-Memory Hardware Workflow (8 GB RAM / Dual-Core)

- Run builds, lints, typechecks, and Playwright (`workers: 1`) **sequentially** (`--concurrency=1`).
- Run only one Next.js dev server at a time unless cross-app testing specifically requires both.
- Avoid Docker, Storybook, or extra browser binaries locally.

## 4. Public vs Private Planning Separation

- Public technical documentation lives in `README.md`, root policy files, and `docs/*.md`.
- Confidential source planning documents (`00-READ-ME` through `10-CLAUDE`), when supplied locally, belong only inside `docs/planning/`, which is ignored by `.gitignore` (preserving `docs/planning/.gitkeep`).

## 5. Git & CI Workflow

- Commit one phase at a time using clear Conventional Commits.
- Obtain owner approval before committing and pushing to `main`; never force-push or touch unrelated parent repositories (`C:\Users\DELL\.git`).
- Every push and PR to `main` runs `.github/workflows/ci.yml` (formatting, ESLint, TypeScript, Vitest coverage, sequential builds, Playwright Chromium + `axe-core`).
