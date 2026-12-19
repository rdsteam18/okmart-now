import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  effectiveFlags,
  featureLabels,
  features,
  checkRows,
  running,
  nextStage,
  updateFeatures,
  type MerchantView,
  type Feature,
} from "@okmart/domain";
import {
  Problem,
  localMode,
  fingerprint,
  type State,
  type InternalTrip,
} from "./storage";
const id = z.uuid();
const token = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const label = z
  .string()
  .trim()
  .min(1)
  .max(55)
  .regex(/^[\p{L}\p{N}\p{M} ._'-]+$/u);
export const products = z
  .array(
    z.strictObject({
      sku: z.string().trim().max(80),
      name: z.string().trim().max(180),
      barcode: z.string().trim().max(45),
      pricePaise: z.int(),
      stock: z.int(),
    }),
  )
  .min(1)
  .max(20000);
export const command = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("flag"),
    key: z.enum(features),
    enabled: z.boolean(),
  }),
  z.strictObject({ action: z.literal("partner"), name: label }),
  z.strictObject({
    action: z.literal("availability"),
    id,
    active: z.boolean(),
  }),
  z.strictObject({
    action: z.literal("assign"),
    ref: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/),
    partnerId: id,
  }),
  z.strictObject({ action: z.literal("cancel"), id }),
  z.strictObject({ action: z.literal("links"), id }),
  z.strictObject({
    action: z.literal("pos"),
    source: label,
    items: products,
    publish: z.boolean().optional(),
  }),
  z.strictObject({ action: z.literal("disconnect") }),
  z.strictObject({ action: z.literal("pull") }),
]);
export const liveCommand = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("watch"), token }),
  z.strictObject({
    action: z.literal("status"),
    token,
    stage: z.enum(["accepted", "on_route", "delivered"]),
  }),
  z.strictObject({ action: z.literal("pause"), token }),
  z.strictObject({
    action: z.literal("locate"),
    token,
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    accuracy: z.number().min(0).max(5000),
    time: z.int().positive(),
  }),
]);
export const forbid = (msg: string): never => {
  throw new Problem(409, msg);
};
export function view(state: State): MerchantView {
  const { version, flags, dispatch, pos } = state;
  return {
    version,
    flags,
    partners: dispatch.partners,
    trips: dispatch.trips.map(({ riderHash: _a, customerHash: _b, ...t }) => ({
      ...t,
      fix:
        running(t) &&
        effectiveFlags(flags).tracking &&
        t.fix &&
        Date.now() - t.fix.time < 90000
          ? t.fix
          : null,
    })),
    pos: { ...pos, items: pos.items.slice(0, 40) },
    demo: localMode(),
    canPull:
      !localMode() &&
      !!(
        process.env.GOFRUGAL_ORIGIN &&
        process.env.GOFRUGAL_KEY &&
        process.env.GOFRUGAL_OUTLET
      ),
  };
}
function issue(trip: InternalTrip) {
  const rider = randomBytes(32).toString("base64url"),
    customer = randomBytes(32).toString("base64url");
  trip.riderHash = fingerprint(rider);
  trip.customerHash = fingerprint(customer);
  trip.fix = null;
  return { rider, customer, ref: trip.ref };
}
export function apply(state: State, c: z.infer<typeof command>) {
  const flags = effectiveFlags(state.flags);
  const { partners, trips } = state.dispatch;
  const now = Date.now();
  for (const t of trips) if (!running(t, now)) t.fix = null;
  if (c.action === "flag") {
    const next = updateFeatures(state.flags, c.key, c.enabled);
    const enabled = effectiveFlags(next);
    if (!enabled.partners && trips.some((t) => running(t)))
      return forbid("Complete or cancel active deliveries first");
    if (!enabled.pos && state.pos.connected)
      return forbid("Disconnect the POS before changing inventory authority");
    if (!enabled.tracking) for (const trip of trips) trip.fix = null;
    state.flags = next;
    return;
  }
  if (c.action === "pos" || c.action === "disconnect" || c.action === "pull") {
    if (!flags.pos) return forbid("Enable external POS sync first");
    if (c.action === "disconnect") {
      state.pos.connected = false;
      return;
    }
    if (c.action === "pull") return forbid("Preview the import first");
    if (state.pos.connected && state.pos.source !== c.source)
      return forbid("Disconnect the current source first");
    state.pos = {
      source: c.source,
      items: checkRows(c.items),
      updated: now,
      connected: true,
      publish: c.publish ?? false,
    };
    return;
  }
  if (!flags.partners) return forbid("Delivery partners disabled");
  if (c.action === "partner") {
    if (partners.some((p) => p.name.toLowerCase() === c.name.toLowerCase()))
      return forbid("Partner already exists");
    if (partners.length >= 250) return forbid("Partner limit reached");
    partners.push({ id: randomUUID(), name: c.name, active: true });
    return;
  }
  if (c.action === "availability") {
    const p = partners.find((p) => p.id === c.id);
    if (!p || trips.some((t) => running(t) && t.partnerId === c.id))
      return forbid("Check partner and active assignments");
    p.active = c.active;
    return;
  }
  if (c.action === "assign") {
    if (!partners.some((p) => p.id === c.partnerId && p.active))
      return forbid("Choose an available partner");
    if (
      trips.some(
        (t) =>
          t.ref.toUpperCase() === c.ref.toUpperCase() &&
          (running(t) || t.stage === "delivered"),
      )
    )
      return forbid("Order already assigned or delivered");
    const trip: InternalTrip = {
      id: randomUUID(),
      ref: c.ref,
      partnerId: c.partnerId,
      stage: "assigned",
      expires: now + 12 * 3600000,
      fix: null,
      riderHash: "",
      customerHash: "",
    };
    trips.unshift(trip);
    return issue(trip);
  }
  const t = trips.find((x) => x.id === c.id);
  if (!t || !running(t)) return forbid("Delivery ended");
  if (c.action === "links") return issue(t);
  t.stage = "cancelled";
  t.fix = null;
}
export function live(
  state: State,
  c: z.infer<typeof liveCommand>,
  now = Date.now(),
) {
  const hash = fingerprint(c.token),
    flags = effectiveFlags(state.flags);
  const t = state.dispatch.trips.find(
    (o) => o.customerHash === hash || o.riderHash === hash,
  );
  if (!t || !flags.partners || t.expires <= now)
    throw new Problem(404, "This delivery link is unavailable");
  const rider = t.riderHash === hash;
  if (c.action !== "watch") {
    if (!rider) throw new Problem(403, "View-only link");
    if (!running(t, now)) return forbid("Delivery ended");
    if (c.action === "status") {
      if (nextStage[t.stage] !== c.stage)
        return forbid("Invalid delivery step");
      t.stage = c.stage;
      if (!running(t, now)) t.fix = null;
    } else if (c.action === "pause") t.fix = null;
    else {
      if (!flags.tracking || t.stage !== "on_route")
        return forbid("Location sharing unavailable");
      if (
        c.time > now + 5000 ||
        c.time < now - 60000 ||
        c.time <= (t.fix?.time ?? 0)
      )
        return forbid("Stale position");
      t.fix = {
        lat: c.lat,
        lng: c.lng,
        accuracy: Math.round(c.accuracy),
        time: c.time,
      };
    }
  }
  return {
    rider,
    stage: t.stage,
    partner: state.dispatch.partners.find((p) => p.id === t.partnerId)?.name,
    ref: t.ref,
    tracking: flags.tracking,
    fix:
      flags.tracking && running(t, now) && t.fix && now - t.fix.time < 90000
        ? t.fix
        : null,
  };
}
export function eventName(c: z.infer<typeof command>) {
  return c.action === "flag"
    ? "flag." + featureLabels[c.key as Feature] + "." + String(c.enabled)
    : c.action;
}
