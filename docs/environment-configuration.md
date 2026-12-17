# OKmart Now — Environment Configuration & Secret Boundaries

Typed, centralized, and boundary-enforced environment configuration via `@okmart/config` (`packages/config`).

## 1. Public vs Server-Only Boundaries

| Export                    | Purpose                                                                 | Client-Safe? | Enforcement                                                                        |
| ------------------------- | ----------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| `@okmart/config/public`   | Allowlisted `NEXT_PUBLIC_*` config                                      | Yes          | Direct static `process.env.NEXT_PUBLIC_*` reads; never spreads `process.env`       |
| `@okmart/config/server`   | Server-only DB, auth, encryption, media, payment schemas                | **No**       | Protected by `import "server-only"` (build fails if imported in Client Components) |
| `@okmart/config/defaults` | Local app URLs, allowed protocols, merchant-settings boundary constants | Yes          | Pure constants & types only                                                        |

There is intentionally **no root barrel export** on `@okmart/config` so private schemas cannot be imported accidentally from client bundles.

## 2. Environment Variable Reference

### Public Variables (`@okmart/config/public`)

| Variable                     | Apps               | Local Default                                                         | Production Requirement                                                      |
| ---------------------------- | ------------------ | --------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`        | Storefront / Admin | `http://localhost:3000` (Storefront), `http://localhost:3001` (Admin) | **Required** (`https://` merchant origin)                                   |
| `NEXT_PUBLIC_ASSET_BASE_URL` | Storefront / Admin | Unset (optional)                                                      | Optional CDN/Cloudinary asset origin (`http:`/`https:` without credentials) |

### Server-Only Variables (`@okmart/config/server`)

All server-only service schemas are **lazy-validated**: applications build and boot without external credentials until a service getter (`getDatabaseConfig()`, `getAuthConfig()`, `getEncryptionConfig()`, `getCloudinaryConfig()`, `getRazorpayConfig()`) is called. Validation errors report **only** key paths and sanitized reasons—never raw values or secrets.

| Service            | Variables                                                                           | Notes                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Database**       | `DATABASE_URL`                                                                      | PostgreSQL connection URL (`postgres:` / `postgresql:`); independent database per merchant |
| **Authentication** | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `BETTER_AUTH_SECRET` minimum 32 chars; `BETTER_AUTH_URL` must match app origin             |
| **Encryption**     | `APP_ENCRYPTION_KEY`                                                                | Minimum 32 chars; server-only key for encrypting merchant-managed secrets at rest          |
| **Media**          | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`              | Used when Cloudinary media services are enabled                                            |
| **Payments**       | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`                 | Storefront checkout and webhook verification                                               |

## 3. Application-Specific Setup & Local Development

- Copy `apps/storefront/.env.example` to `apps/storefront/.env.local` when overriding Storefront defaults locally.
- Copy `apps/admin/.env.example` to `apps/admin/.env.local` when overriding Admin defaults locally.
- Next.js natively loads `.env`, `.env.local`, `.env.development.local`, `.env.production.local`, and `.env.test.local` per app directory. No competing global dotenv loader is used.
- Storefront and Admin remain independently configurable and deployable; no cross-application env leakage or shared multi-tenant credentials.

## 4. Production Deployment Configuration

- Deploy `apps/storefront` and `apps/admin` as separate Vercel projects (or independent hosts) with each merchant's own isolated Neon PostgreSQL database and environment variables.
- Configure `NEXT_PUBLIC_APP_URL` and any activated service secrets in the hosting provider's encrypted environment settings rather than committing `.env*` files.
- `turbo.json` tracks `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_ASSET_BASE_URL` on `build.env` so public URL changes invalidate build caches without caching server secrets.

## 5. Merchant Settings Separation

Infrastructure secrets live in environment variables; business/store configuration lives in validated database-backed merchant settings (never environment-only):

- Store name and branding, theme configuration, store opening hours, delivery zones and fees, payment method availability, GST and billing preferences, feature flags, inventory mode, homepage content, and merchant-specific integration settings.
- Any merchant-managed integration secrets stored in the database must be encrypted at rest using `APP_ENCRYPTION_KEY` and decrypted strictly server-side.
- Security controls (server-only secret isolation, encryption at rest, authentication/session verification, webhook signature verification, and input validation) **cannot** be disabled by merchant feature flags.

## 6. Secret Management & Rotation Guidance

- Never commit `.env`, `.env.local`, `.env.*.local`, keys, or connection strings (only `.env.example` templates are tracked).
- Rotate `BETTER_AUTH_SECRET`, `APP_ENCRYPTION_KEY` (with re-encryption migration), `RAZORPAY_*`, and `CLOUDINARY_*` credentials immediately if exposure is suspected, and store separate credentials per environment (`development`, `test`, `production`) and per merchant.
