import { settings, handle, json, publicStock } from "@okmart/db/server";
export function GET(request: Request) {
  return handle(async () => {
    const flags = await settings();
    if (!flags.pos) return json({ error: "Unavailable" }, 403);
    const params = new URL(request.url).searchParams;
    const page = Number(params.get("page") ?? 0),
      q = (params.get("q") ?? "").trim();
    if (!Number.isInteger(page) || page < 0 || page > 833 || q.length > 100)
      return json({ error: "Invalid page or search" }, 400);
    const items = await publicStock(page, q);
    return json({ items: items.slice(0, 24), more: items.length > 24 });
  });
}
