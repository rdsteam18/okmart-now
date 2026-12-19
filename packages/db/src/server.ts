import "server-only";
import { z } from "zod";
import { effectiveFlags, fromGoFrugal } from "@okmart/domain";
import {
  loadState,
  localMode,
  publicSettings,
  saveState,
  Problem,
} from "./storage";
import {
  command,
  apply,
  live,
  liveCommand,
  view,
  eventName,
} from "./operations";
export { localMode, Problem };
export async function settings() {
  return effectiveFlags(await publicSettings());
}
export const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return json({ error: "Invalid request. Check the fields." }, 400);
    return json({ error: "Service unavailable. Check setup or retry." }, 503);
  }
}
export function isLocal(request: Request) {
  const host = request.headers.get("host")?.split(":")[0];
  return localMode() && (host === "localhost" || host === "127.0.0.1");
}
export async function readBody(
  request: Request,
  limit = 4096,
  service = false,
) {
  if (!service) {
    const origin = request.headers.get("origin");
    const expected = isLocal(request)
      ? "http://" + request.headers.get("host")
      : process.env.BETTER_AUTH_URL;
    if (
      !origin ||
      origin !== expected ||
      request.headers.get("sec-fetch-site") === "cross-site"
    )
      throw new Problem(403, "Untrusted request");
  }
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new Problem(415, "JSON required");
  return await bounded(request, limit);
}
async function bounded(input: Response | Request, max: number) {
  if (Number(input.headers.get("content-length")) > max)
    throw new Problem(413, "Payload too large");
  const reader = input.body?.getReader();
  if (!reader) throw new Problem(400, "Missing body");
  const decoder = new TextDecoder();
  let data = "",
    size = 0;
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.length;
    if (size > max) {
      await reader.cancel();
      throw new Problem(413, "Payload too large");
    }
    data += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(data + decoder.decode()) as unknown;
}
async function pull() {
  if (localMode())
    throw new Problem(
      403,
      "Direct POS sync requires a secured merchant deployment",
    );
  const {
    GOFRUGAL_ORIGIN: origin,
    GOFRUGAL_KEY: key,
    GOFRUGAL_OUTLET: outlet,
  } = process.env;
  if (!origin || !key || !outlet)
    throw new Problem(503, "Configure GoFrugal on the server first");
  const url = new URL(origin);
  if (url.origin !== origin || url.protocol !== "https:")
    throw new Problem(503, "Configure a trusted HTTPS origin");
  const res = await fetch(new URL("/WebReporter/api/v1/items", url), {
    headers: { "X-Auth-Token": key },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok)
    throw new Problem(
      502,
      "GoFrugal connection failed. Check access and outlet.",
    );
  const data = await bounded(res, 8000000);
  try {
    return fromGoFrugal(data, outlet);
  } catch {
    throw new Problem(
      422,
      "Check outlet, unique item codes and available stock",
    );
  }
}
export async function operations(request: Request, actor: string) {
  const state = await loadState();
  if (request.method === "GET")
    return json({ ...view(state), total: state.pos.items.length });
  const body = z
    .strictObject({ version: z.int().nonnegative(), change: command })
    .parse(await readBody(request, 3500000));
  if (body.version !== state.version)
    throw new Problem(409, "Changes detected. Reload before saving.");
  if (body.change.action === "pull") {
    if (!effectiveFlags(state.flags).pos)
      throw new Problem(403, "POS disabled");
    return json({ items: await pull() });
  }
  return commit(state, body.change, actor);
}
async function commit(
  state: Awaited<ReturnType<typeof loadState>>,
  change: z.infer<typeof command>,
  actor: string,
) {
  let links;
  try {
    links = apply(state, change);
  } catch (e) {
    if (e instanceof Problem) throw e;
    throw new Problem(422, e instanceof Error ? e.message : "Invalid change");
  }
  await saveState(state, actor, eventName(change));
  return json({ ...view(state), total: state.pos.items.length, links });
}
export async function delivery(request: Request) {
  throttle(request);
  if (localMode() && !isLocal(request)) throw new Problem(403, "Use localhost");
  const c = liveCommand.parse(await readBody(request));
  const state = await loadState(),
    result = live(state, c);
  if (c.action !== "watch")
    await saveState(state, "partner:" + result.ref, "delivery." + c.action);
  return json(result);
}
export async function feed(request: Request) {
  throttle(request);
  if (localMode())
    throw new Problem(403, "External clients require a secured deployment");
  const key = process.env.POS_INGEST_TOKEN;
  if (
    !key ||
    key.length < 32 ||
    request.headers.get("authorization") !== "Bearer " + key
  )
    throw new Problem(401, "Authorization required");
  const body = z
    .strictObject({
      version: z.int().nonnegative(),
      source: z.string().min(1).max(55),
      items: z.unknown(),
    })
    .parse(await readBody(request, 3500000, true));
  const state = await loadState();
  if (
    !effectiveFlags(state.flags).pos ||
    !state.pos.connected ||
    state.pos.source !== body.source
  )
    throw new Problem(403, "Connect this source first");
  if (body.version !== state.version)
    return json(
      { error: "Refresh version and retry", version: state.version },
      409,
    );
  const c = command.parse({
    action: "pos",
    source: body.source,
    items: body.items,
    publish: state.pos.publish ?? false,
  });
  await commit(state, c, "pos-feed");
  return json({ count: state.pos.items.length, version: state.version });
}

export { localStock, publicStock } from "./storage";

// Additional per-instance burst control. Configure a distributed edge limit on public deployments.
const buckets = new Map<string, { hits: number; until: number }>();
function throttle(request: Request) {
  const now = Date.now();
  const ip = process.env.VERCEL
    ? request.headers
        .get("x-vercel-forwarded-for")
        ?.split(",")[0]
        ?.trim()
        .slice(0, 64)
    : undefined;
  const key = new URL(request.url).pathname + "|" + (ip || "shared");
  const bucket = buckets.get(key);
  if (!bucket || bucket.until <= now) {
    if (buckets.size >= 4000) {
      for (const [k, v] of buckets) if (v.until <= now) buckets.delete(k);
      if (buckets.size >= 4000) throw new Problem(429, "Retry shortly");
    }
    buckets.set(key, { hits: 1, until: now + 60000 });
    return;
  }
  if (++bucket.hits > (ip ? 90 : 1200)) throw new Problem(429, "Retry shortly");
}
