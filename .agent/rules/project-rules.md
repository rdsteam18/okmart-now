---
description: Core OKmart Now scope, phase discipline, monorepo boundaries, and POS restrictions
trigger: always_on
---

# Project Rules — OKmart Now

- Follow [AGENTS.md](../../AGENTS.md) as the canonical rulebook.
- Work strictly within the authorized phase; do not start the next phase automatically or deploy unprompted.
- Preserve the independent per-merchant deployment architecture (no shared multi-tenant SaaS database).
- Keep `apps/storefront` (port `3000`, `okmartnow.com`) and `apps/admin` (port `3001`, `admin.okmartnow.com`) independently deployable.
- Place shared UI, domain logic, DB schemas, config, security, i18n, integrations, and utilities in `packages/*` (`@okmart/*`).
- Never implement walk-in counter billing, cash register software, counter POS terminals, thermal counter billing, or full accounting software.
- Never commit confidential planning documents (`docs/planning/`), `.env*` secrets, or machine-local `.vscode/settings.json`.
- Request owner approval before committing and pushing; never force-push or modify unrelated repositories.
