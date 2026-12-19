import { settings, handle, json } from "@okmart/db/server";
export function GET() {
  return handle(async () => json(await settings()));
}
