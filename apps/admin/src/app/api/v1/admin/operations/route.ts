import { owner } from "@/lib/owner";
import { operations, handle } from "@okmart/db/server";
function route(request: Request) {
  return handle(async () => operations(request, await owner(request)));
}
export const GET = route;
export const POST = route;
