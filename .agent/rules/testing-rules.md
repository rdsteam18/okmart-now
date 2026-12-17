---
description: Code quality, formatting, Vitest unit tests, Playwright E2E, axe-core accessibility, and low-RAM rules
trigger: model_decision
---

# Testing & Quality Rules — OKmart Now

- Run `pnpm check` (`format:check`, `lint`, `typecheck`, `test`) before proposing commits; run sequential builds (`pnpm build:storefront`, `pnpm build:admin`) and `pnpm test:e2e` when UI, routing, or build config changes.
- Keep `tsconfig.json` `"strict": true` and `eslint.base.mjs` rules active; never disable lint/test rules or fabricate passing results.
- Write meaningful unit tests in `tests/unit/` (Vitest, Node environment) and sequential browser/a11y tests in `tests/e2e/` (`workers: 1`, Chromium-only, `@axe-core/playwright`).
- Never terminate unrelated user processes if ports `3000`/`3001` are occupied; stop test-managed servers cleanly after tests.
- Report automated `axe-core` and V8 coverage results accurately without claiming full WCAG 2.2 AA certification or complete project coverage.
- Keep local runs lightweight for 8 GB RAM / dual-core hardware (`--concurrency=1` builds/lint/typecheck, sequential execution).
