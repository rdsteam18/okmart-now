import { ownerAuth } from "@/lib/owner";
import { handle, Problem } from "@okmart/db/server";
const allowed = [
  "sign-in/email",
  "sign-out",
  "two-factor/verify-totp",
  "two-factor/enable",
  "get-session",
];
function route(request: Request) {
  return handle(async () => {
    const name = new URL(request.url).pathname.slice("/api/auth/".length);
    if (name === "two-factor/verify-totp" && request.method === "POST") {
      const body = await request.clone().json();
      if (body?.trustDevice)
        throw new Problem(403, "Verify this sign-in with MFA");
    }
    if (!allowed.includes(name)) throw new Problem(404, "Unavailable");
    if (name === "two-factor/enable") {
      const secret = process.env.OKMART_ENROLLMENT_KEY;
      if (
        !secret ||
        secret.length < 32 ||
        request.headers.get("x-enrollment") !== secret
      )
        throw new Problem(403, "Enrollment not authorized");
      const session = await ownerAuth().api.getSession({
        headers: request.headers,
      });
      if (
        !session ||
        session.user.twoFactorEnabled ||
        session.user.email.toLowerCase() !==
          process.env.OKMART_OWNER_EMAIL?.toLowerCase()
      )
        throw new Problem(403, "Check owner setup");
    }
    return ownerAuth().handler(request);
  });
}
export const POST = route;
export const GET = route;
