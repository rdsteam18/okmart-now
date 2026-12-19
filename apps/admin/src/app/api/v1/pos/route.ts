import { feed, handle } from "@okmart/db/server";
export function POST(request: Request) {
  return handle(() => feed(request));
}
