# OKmart Now — AI Development Agent Instructions

Canonical development rules for all AI coding agents operating in the **OKmart Now** repository (`DJP TECH`).

## 1. Documentation Source of Truth

- Primary public baseline (Development Baseline v3.0):
  - [docs/project-overview.md](./docs/project-overview.md)
  - [docs/architecture.md](./docs/architecture.md)
  - [docs/development-roadmap.md](./docs/development-roadmap.md)
  - [docs/development-workflow.md](./docs/development-workflow.md)
  - [docs/coding-standards.md](./docs/coding-standards.md)
  - [docs/security-guidelines.md](./docs/security-guidelines.md)
  - [docs/design-system.md](./docs/design-system.md)
  - [docs/environment-configuration.md](./docs/environment-configuration.md)
  - [docs/testing-and-quality.md](./docs/testing-and-quality.md)
  - [docs/decision-log.md](./docs/decision-log.md)
  - [docs/project-status.md](./docs/project-status.md)
- Detailed modular rules (also see [.agent/rules/](./.agent/rules/)):
  - [project-rules.md](./.agent/rules/project-rules.md)
  - [frontend-rules.md](./.agent/rules/frontend-rules.md)
  - [backend-rules.md](./.agent/rules/backend-rules.md)
  - [security-rules.md](./.agent/rules/security-rules.md)
  - [testing-rules.md](./.agent/rules/testing-rules.md)
- Preserve framework-generated app rules in `apps/storefront/AGENTS.md` and `apps/admin/AGENTS.md`.
- Private source planning documents (`00-READ-ME` through `10-CLAUDE`), when supplied locally, belong exclusively in the Git-ignored `docs/planning/` folder and must never be committed to this public repository.

## 2. Mandatory Agent Rules

1. Read the approved requirements before implementing a feature.
2. Work only on the currently authorized phase.
3. Never silently change approved architecture (independent per-merchant deployment and DB; separate `apps/storefront` and `apps/admin` Next.js apps; shared `packages/*` monorepo).
4. Ask the owner before material scope changes.
5. Do not add unapproved paid services.
6. Do not expose secrets, private connection strings, credentials, or confidential business records.
7. Never hardcode merchant business settings (store name, branding, theme, opening hours, delivery zones/fees, payment availability, GST/billing preferences, feature flags, inventory mode, homepage content, or merchant integration settings belong in validated database-backed settings).
8. Reuse shared workspace packages (`@okmart/*`).
9. Do not duplicate business logic across `apps/storefront` and `apps/admin`.
10. Use strict TypeScript (`"strict": true`, no `any`).
11. Do not fabricate functionality, vendor APIs, planning document contents, or test results.
12. Do not disable tests, lint rules, or security controls to obtain passing results.
13. Fix genuine defects without unrelated rewrites.
14. Run relevant tests after changes (`pnpm check` for local checks; `pnpm build:storefront` / `pnpm build:admin` and `pnpm test:e2e` sequentially when UI/config/app behavior changes).
15. Update documentation when behavior, architecture, or status changes.
16. Do not automatically proceed to the next phase.
17. Request approval before committing and pushing.
18. Never force-push or modify unrelated repositories (never touch `C:\Users\DELL\.git`).
19. Do not deploy without explicit authorization.
20. Keep development lightweight (8 GB RAM dual-core laptop: `pnpm` exclusively, sequential builds/tests, 1 Playwright worker, no Docker/Storybook, no repetitive environment audits).

## 3. Permanent Fast Development Mode Policy

- **Development speed without compromising security or correctness:**
  - Prioritize implementation over repeated analysis; read only files relevant to the current task.
  - Reuse existing `@okmart/*` components, helpers, types, and adapters; implement related features together without unnecessary refactoring or new dependencies.
  - Do not repeat environment audits, inspect unchanged files unnecessarily, or spend time re-investigating unresolved remote GitHub CI runs without new logs.
- **Optimized testing rules:**
  - Run targeted TypeScript, ESLint, and Vitest unit checks during implementation and run only relevant Playwright tests (`workers: 1`, 1 server at a time).
  - If a browser test fails, fix and rerun that targeted test first; never rerun the entire browser suite merely for selector, assertion, or documentation changes.
  - Reuse valid test results when relevant inputs remain unchanged; run a final `pnpm check` and one production build for the affected app at phase completion, plus full frontend regression at `B3.11` and major milestones.
  - Capture only 2–3 representative screenshots per phase and provide concise factual reports distinguishing passed, failed, deferred, and not-run checks.

## 4. Critical POS Scope Restriction

- OKmart Now is a **grocery commerce platform**, NOT a counter POS system.
- Do **not** implement walk-in counter billing, cash register software, counter POS terminals, thermal counter billing systems, or full accounting software.
- Support only two inventory modes:
  1. Independent online inventory (merchants without external POS).
  2. External POS-connected inventory (external POS is authoritative; V2 scope; never invent vendor API endpoints).
