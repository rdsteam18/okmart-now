# Merchant operations

The admin app has a dedicated owner console at `/operations`. Storefront and Admin share the same merchant database with different credentials. Use a separate database and authentication setup for each deployment. No paid service is provisioned by the application.

## Local walkthrough

1. Use Node 24 and `pnpm install --frozen-lockfile`. Start `pnpm dev:admin` and open `http://127.0.0.1:3001/operations`.
2. In Features, enable Delivery partners, Live map tracking and External POS sync. Confirm each change. Optional child settings pause with their parent and resume with their previous values. Security remains mandatory. Active trips must finish or be cancelled before switching off dispatch. Disconnect the POS before changing inventory authority.
3. Under Delivery, add a test partner and assign a test order reference. Open the two private links separately. The partner accepts, starts delivery and chooses whether to share GPS. The customer can only watch. Use a test GPS position in development. The map is opt-in. The user opening it sends the position to OpenStreetMap. Do not expose the test server to a LAN or public tunnel.
4. Under POS setup, choose a source name and a CSV or XLSX file. Check column mappings, validate and confirm. Publishing the availability list is optional and includes every name, price and in-stock indicator. Use public-safe merchandise names. Disconnect to stop publication. Visit the Storefront on port 3000 using `pnpm dev:storefront`. On small machines stop the admin server first.
5. Local preview uses synthetic commerce data and a per-checkout temporary JSON file in the system temp directory when no DATABASE_URL is set. Use only disposable test data. The owner preview is restricted to non-production loopback requests without a database. Never run the dev server in production. Production demo catalog mode cannot authorize changes.

Sample CSV for the demo variants

```csv
SKU,Name,Price,Stock,Barcode
OKM-001-V1,Fresh tomatoes,44.10,22,890100000101
```

Each import replaces a full snapshot. Use one row per unique SKU and unique non-empty barcode. Store codes as text, prices in rupees with up to two decimal places and stock in whole base units. Choose at most 20,000 rows, 60 columns, a 1 MB file and a first worksheet containing headers. The API also enforces a 3.5 MB request limit. In the local preview, an exact SKU or barcode maps a variant, conflicting matches and missing rows are unavailable. The legacy Storefront and Admin fixture catalogs have different IDs. The live availability list is read-only. An imported row does not create a sellable product, tax configuration or order.

## Provisioning a merchant

- Apply [0001_operations.sql](../packages/db/migrations/0001_operations.sql) as a migration owner on a fresh isolated Neon database. Grant membership of `okmart_ops` to the restricted Admin login and `okmart_public` to a different Storefront login. Both logins require schema usage. Neither may own tables or bypass RLS. Set each app's private DATABASE_URL accordingly. The public role reads flags and the filtered stock view only. The migration is idempotent. Back up before applying to any existing database.
- For Better Auth use an isolated admin auth database or dedicated schema and login, never a shared customer session table. Set ADMIN_AUTH_DATABASE_URL for the restricted authentication runtime. Create the schema with a separate migration login via ADMIN_AUTH_MIGRATION_URL. The login must have runtime read/write access only to Better Auth tables and their sequences. Configure an HTTPS admin origin in BETTER_AUTH_URL with no trailing slash, BETTER_AUTH_SECRET, OKMART_OWNER_EMAIL and OKMART_ENROLLMENT_KEY through server secret management. Use independent random secrets of at least 32 characters.
- In a trusted terminal, supply OKMART_FIRST_PASSWORD (at least 14 characters) and the migration values via a secure environment. Run `node apps/admin/scripts/setup-owner.mjs` from the root. The script uses Better Auth's migration API and bootstraps only an empty user table. Keep the migration URL and first password out of the web runtime. Remove them from the terminal environment. On first login, use the enrollment key and authenticator app to verify TOTP. Remove OKMART_ENROLLMENT_KEY after verification. Do not put the authenticator seed into chat, logs or screenshots.
- Require HTTPS and restrict access to the admin app. Validate admin login, MFA, cookie isolation, rate limits, role grants and live requests on staging before launch. Configure request throttling on public tracking and ingestion endpoints. Never cache private responses. Rotate merchant credentials independently.
- Verify the deployment from a second device. Feature settings refresh on focus, reconnect and every 12 seconds in visible tabs. The server checks feature dependencies for the new actions. This module does not replace the remaining customer auth, order and payment backend.

## POS interface

- The optional [GoFrugal RetailEasy item listing](https://community.gofrugal.com/portal/en/kb/gofrugalretaileasy/ecommerce-integration/api-integration/articles/list-all-items) reads a single configured outlet through a merchant-controlled trusted HTTPS gateway. Set GOFRUGAL_ORIGIN, GOFRUGAL_KEY and GOFRUGAL_OUTLET on the admin server. The path is `/WebReporter/api/v1/items`, authenticated with X-Auth-Token. Do not expose a shop's local POS port to the Internet. Verify the vendor edition, license, location and response shape. Preview and confirm the result. Multiple stock rows require distinct reference codes.
- Other systems can export CSV/XLSX or use a merchant-managed connector with the authenticated admin `POST /api/v1/pos` endpoint. First import and confirm a source through the owner console. Configure an independent random POS_INGEST_TOKEN in server secret storage and send it only as a bearer token over HTTPS. JSON uses integer paise. The following is an example payload.

```json
{
  "source": "CSV",
  "version": 3,
  "items": [
    {
      "sku": "OKM-001-V1",
      "barcode": "890100000101",
      "name": "Fresh tomatoes",
      "pricePaise": 4410,
      "stock": 22
    }
  ]
}
```

The console displays the current revision. A 409 response indicates concurrent changes. Re-read the current POS source and reconcile before retrying. A stale writer cannot replace a newer revision. The feed cannot enable itself, change publication or switch providers. This interface supports inbound stock snapshots. Vendor-specific outbound order push, background scheduling, partial sync, and real merchant acceptance remain open.

## Delivery boundaries

- Manually assign a reference or use Assign partner on a ready delivery in the legacy order preview. The dispatch register is independent of the existing simulated order and payment state. Replacing links revokes both previous capabilities. Send the rider link only to the assigned person. Viewing links are sensitive too. A token is placed in the URL fragment. Only its digest is stored. It expires after 12 hours.
- The rider can share only while out for delivery. Keeping the page in the foreground is required. Both dashboards suppress coordinates older than 90 seconds. A pause, cancellation, completion or disabling tracking clears the fix. Closing a tab, interruption and expiry do not guarantee immediate physical deletion. Expired fixes are cleared on subsequent operations. Plan a data-retention job before production.
- The owner console displays a bounded item preview. Its initial single-row, revision-checked storage targets a small merchant. Concurrent trips can produce conflicts. Before high-volume launch, move dispatches and stock lines to indexed tables and load-test concurrent updates.
- This release has no background rider app, route optimization, guaranteed ETA, automated messaging or third-party courier booking. No customer details or addresses belong in delivery references. Validate the egress policy for the embedded map and decide on a production map service before commercial rollout.
