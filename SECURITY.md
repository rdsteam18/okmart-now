# Security Policy

OKmart Now is developed and maintained by **DJP TECH** with security-by-design boundaries enforced across infrastructure, application code, and deployment.

## Security Architecture Summary

- **Secret Isolation:** Server-only secrets (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `APP_ENCRYPTION_KEY`, payment/media secrets) are strictly isolated via `@okmart/config/server` (`import "server-only"`). Browser-exposed configuration is allowlisted in `@okmart/config/public`.
- **Merchant Isolation:** Each merchant deployment runs with its own independent database and infrastructure configuration—there is no shared multi-tenant SaaS database.
- **Non-Disableable Security Controls:** Authentication, authorization, session separation, server-authoritative pricing, atomic stock reservation, webhook signature verification, encryption at rest, rate limiting, and audit logging cannot be disabled via merchant feature flags.
- **Production CSP Note:** Production deployments require strict Content Security Policy headers; pre-hydration `ThemeScript` compatibility with strict nonce/hash-based CSP is tracked as an explicit future security requirement before production launch.

## Detailed Baseline & Guidelines

For complete security requirements, see [docs/security-guidelines.md](./docs/security-guidelines.md) and [docs/environment-configuration.md](./docs/environment-configuration.md).

## Reporting Security Issues

If you discover a potential security issue in this repository, please report it privately through an authorized DJP TECH project channel rather than posting sensitive exploit details, credentials, or private configurations in public issues or pull requests.

_(Note: This policy does not establish formal bug-bounty programs, response-time SLAs, or third-party security certifications.)_
