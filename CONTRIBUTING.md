# Contributing to OKmart Now

OKmart Now is a proprietary project developed by **DJP TECH** (`Proprietary — All rights reserved`). Contributions are limited to authorized project contributors working within the approved phase roadmap.

## Before You Start

1. Read [AGENTS.md](./AGENTS.md), [docs/project-overview.md](./docs/project-overview.md), [docs/architecture.md](./docs/architecture.md), and [docs/coding-standards.md](./docs/coding-standards.md).
2. Use Node.js `24.21.0` and `pnpm@10.34.10` (never `npm` or `yarn`).
3. Work strictly within the currently authorized development phase and do not introduce unapproved dependencies, paid services, or scope changes.

## Local Workflow & Quality Gates

- Install workspace dependencies from the repository root:

  ```powershell
  pnpm install
  ```

- Run the lightweight quality gate before proposing changes:

  ```powershell
  pnpm check
  ```

- Run sequential production builds and Playwright + `axe-core` checks when changing UI, configuration, or routing:

  ```powershell
  pnpm build:storefront
  pnpm build:admin
  pnpm test:e2e
  ```

See [docs/development-workflow.md](./docs/development-workflow.md) and [docs/testing-and-quality.md](./docs/testing-and-quality.md) for detailed instructions.

## Public Repository Safety

- **Never commit** `.env`, `.env.local`, credentials, private connection strings, customer data, commercial quotations, machine-local `.vscode/settings.json`, or confidential planning documents (`docs/planning/`).
- Use Conventional Commit messages scoped to the active phase and obtain owner approval before committing and pushing to `main`.
