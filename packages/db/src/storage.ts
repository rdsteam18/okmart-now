import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { integer, pgTable, jsonb, text } from "drizzle-orm/pg-core";
import { and, eq, sql } from "drizzle-orm";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { open, readFile, rename, unlink } from "node:fs/promises";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import {
  defaultFlags,
  type Flags,
  type MerchantView,
  type Trip,
  type Partner,
} from "@okmart/domain";
export type InternalTrip = Trip & { riderHash: string; customerHash: string };
export type State = {
  version: number;
  flags: Flags;
  dispatch: { partners: Partner[]; trips: InternalTrip[] };
  pos: MerchantView["pos"];
};
const table = pgTable("merchant_operations", {
  id: integer().primaryKey(),
  version: integer("revision").notNull(),
  flags: jsonb().$type<Flags>().notNull(),
  dispatch: jsonb().$type<State["dispatch"]>().notNull(),
  pos: jsonb().$type<State["pos"]>().notNull(),
  actor: text().notNull(),
  event: text().notNull(),
});
export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function localMode() {
  return (
    process.env.NODE_ENV !== "production" &&
    !process.env.DATABASE_URL &&
    !process.env.VERCEL
  );
}
export function fingerprint(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
function devFile() {
  const key = fingerprint(
    resolve(process.cwd(), "../..") + (process.env.OKMART_TEST_SCOPE ?? ""),
  ).slice(0, 24);
  return join(tmpdir(), "okmart-fixture-" + key + ".json");
}
function client() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Problem(503, "Merchant database is not configured");
  return drizzle(neon(url));
}
const notOwner = sql`not exists (select 1 from pg_roles where rolname=current_user and (rolsuper or rolbypassrls)) and current_user <> (select tableowner from pg_tables where schemaname='public' and tablename='merchant_operations')`;
export async function publicSettings(): Promise<Flags> {
  if (localMode()) return (await loadState()).flags;
  if (!process.env.DATABASE_URL) return defaultFlags;
  const [row] = await client()
    .select({ flags: table.flags })
    .from(table)
    .where(and(eq(table.id, 1), notOwner));
  if (!row) throw new Problem(503, "Store configuration unavailable");
  return { ...defaultFlags, ...row.flags };
}
export async function loadState(): Promise<State> {
  if (localMode()) {
    try {
      return JSON.parse(await readFile(devFile(), "utf8")) as State;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
    return {
      version: 0,
      flags: { ...defaultFlags },
      dispatch: { partners: [], trips: [] },
      pos: { source: "", items: [], connected: false, updated: 0 },
    };
  }
  const [row] = await client()
    .select()
    .from(table)
    .where(and(eq(table.id, 1), notOwner));
  if (!row) throw new Problem(503, "Operations are not configured");
  return {
    version: row.version,
    flags: { ...defaultFlags, ...row.flags },
    dispatch: row.dispatch,
    pos: row.pos,
  };
}
export async function saveState(state: State, actor: string, event: string) {
  const conflict = new Problem(409, "Data changed. Refresh and retry.");
  const version = state.version + 1;
  if (localMode()) {
    const path = devFile();
    const handle = await open(path + ".lock", "wx", 0o600).catch(() => {
      throw conflict;
    });
    try {
      if ((await loadState()).version !== state.version) throw conflict;
      const temp = path + randomUUID();
      const output = await open(temp, "wx", 0o600);
      try {
        await output.writeFile(JSON.stringify({ ...state, version }));
      } finally {
        await output.close();
      }
      await rename(temp, path);
    } finally {
      await handle.close();
      await unlink(path + ".lock");
    }
  } else {
    const update = {
      version,
      event,
      actor,
      ...(event === "pos" || event === "disconnect"
        ? { pos: state.pos }
        : event.startsWith("flag.")
          ? { flags: state.flags, dispatch: state.dispatch }
          : { dispatch: state.dispatch }),
    };
    const result = await client()
      .update(table)
      .set(update)
      .where(and(eq(table.id, 1), eq(table.version, state.version), notOwner))
      .returning({ version: table.version });
    if (!result.length) throw conflict;
  }
  state.version = version;
}

export function localStock() {
  if (!localMode()) return null;
  let state: State;
  try {
    state = JSON.parse(readFileSync(devFile(), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  if (!state.flags.pos || !state.pos.connected) return null;
  const bySku = new Map(state.pos.items.map((i) => [i.sku.toUpperCase(), i]));
  const byBarcode = new Map(
    state.pos.items.filter((i) => i.barcode).map((i) => [i.barcode, i]),
  );
  return {
    ...state.pos,
    match: (sku: string, barcode: string) => {
      const code = bySku.get(sku.toUpperCase()),
        scan = byBarcode.get(barcode);
      if (code && scan && code !== scan) return undefined;
      return code ?? scan;
    },
  };
}
export async function publicStock(page: number, query: string) {
  const offset = page * 24;
  if (localMode()) {
    const pos = localStock();
    if (!pos?.publish) return [];
    return pos.items
      .filter((i) => i.name.toLowerCase().includes(query.toLowerCase()))
      .slice(offset, offset + 25)
      .map((i) => ({
        name: i.name,
        price: i.pricePaise,
        available: i.stock > 0,
      }));
  }
  if (!process.env.DATABASE_URL) return [];
  const result = await client().execute(
    sql`SELECT name, price, available FROM public.okmart_feed WHERE ${notOwner} AND strpos(lower(name),lower(${query}))>0 ORDER BY ord LIMIT 25 OFFSET ${offset}`,
  );
  return result.rows;
}
