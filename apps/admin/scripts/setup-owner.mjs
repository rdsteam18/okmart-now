import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { twoFactor } from "better-auth/plugins";
import { Pool } from "pg";
const {
  ADMIN_AUTH_MIGRATION_URL: connectionString,
  OKMART_OWNER_EMAIL: email,
  OKMART_FIRST_PASSWORD: password,
  BETTER_AUTH_SECRET: secret,
  BETTER_AUTH_URL: baseURL,
  OKMART_ENROLLMENT_KEY: key,
} = process.env;
if (
  !connectionString ||
  !email ||
  !password ||
  password.length < 14 ||
  !secret ||
  secret.length < 32 ||
  !key ||
  key.length < 32 ||
  !baseURL?.startsWith("https://")
)
  throw Error("Configure owner setup environment.");
const pool = new Pool({ connectionString, max: 1 });
try {
  const options = {
    database: pool,
    baseURL,
    secret,
    appName: "OKmart Admin",
    emailAndPassword: { enabled: true, minPasswordLength: 14 },
    plugins: [twoFactor()],
    rateLimit: { enabled: true, storage: "database" },
    advanced: { cookiePrefix: "okmart-admin", useSecureCookies: true },
  };
  const { runMigrations } = await getMigrations(options);
  await runMigrations();
  const result = await pool.query('select 1 from "user" limit 1');
  if (!result.rowCount)
    await betterAuth(options).api.signUpEmail({
      body: { email, password, name: "Store owner" },
    });
  process.stdout.write("Admin schema ready. Open /operations to enroll MFA.\n");
} catch {
  process.stderr.write("Check migration access and owner setup.\n");
  process.exitCode = 1;
} finally {
  await pool.end();
}
