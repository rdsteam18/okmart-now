import "server-only";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { Pool } from "pg";
import { isLocal, Problem } from "@okmart/db/server";
function createAuth() {
  const {
    BETTER_AUTH_SECRET: secret,
    BETTER_AUTH_URL: baseURL,
    ADMIN_AUTH_DATABASE_URL: connectionString,
    OKMART_OWNER_EMAIL: owner,
  } = process.env;
  if (
    !connectionString ||
    !owner ||
    !secret ||
    secret.length < 32 ||
    !baseURL?.startsWith("https://") ||
    new URL(baseURL).origin !== baseURL
  )
    throw new Problem(503, "Configure owner access and MFA first");
  return betterAuth({
    secret,
    baseURL,
    appName: "OKmart Admin",
    database: new Pool({ connectionString, max: 3 }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 14,
    },
    plugins: [twoFactor()],
    advanced: { cookiePrefix: "okmart-admin", useSecureCookies: true },
    session: { expiresIn: 3600, disableSessionRefresh: true },
    rateLimit: { enabled: true, storage: "database", window: 60, max: 20 },
  });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function ownerAuth() {
  return (instance ??= createAuth());
}
export async function owner(request: Request) {
  if (isLocal(request)) return "local-preview";
  const s = await ownerAuth().api.getSession({
    headers: request.headers,
    query: { disableCookieCache: true },
  });
  if (
    !s ||
    s.user.email.toLowerCase() !==
      process.env.OKMART_OWNER_EMAIL?.toLowerCase() ||
    !s.user.twoFactorEnabled
  )
    throw new Problem(401, "Owner login and MFA required");
  return s.user.id;
}
