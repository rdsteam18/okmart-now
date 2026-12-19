import { delivery, handle } from "@okmart/db/server";
export function POST(request: Request) {
  return handle(() => delivery(request));
}
