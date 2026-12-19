import { expect, it, describe, vi, afterEach } from "vitest";
import {
  defaultFlags,
  updateFeatures,
  effectiveFlags,
  featureForPath,
  csvMatrix,
  suggestMapping,
  mappedRows,
  fromGoFrugal,
} from "@okmart/domain";
import {
  apply,
  command,
  live,
  liveCommand,
  view,
} from "../../packages/db/src/operations";
import { type State, localMode } from "../../packages/db/src/storage";
import { readBody, feed } from "../../packages/db/src/server";
function fixture(): State {
  return {
    flags: { ...defaultFlags, partners: true, tracking: true, pos: true },
    version: 0,
    dispatch: { partners: [], trips: [] },
    pos: { source: "", updated: 0, connected: false, items: [] },
  };
}
function assignment() {
  const state = fixture();
  apply(state, { action: "partner", name: "Test rider" });
  const assign = {
    action: "assign",
    ref: "SAMPLE-1",
    partnerId: state.dispatch.partners[0].id,
  } as const;
  const links = apply(state, assign)!;
  return { state, links, assign };
}
afterEach(() => vi.unstubAllEnvs());
describe("merchant controls", () => {
  it("pauses child features, preserves choices, rejects unsafe flags", () => {
    const flags = updateFeatures(
      { ...defaultFlags, deals: false },
      "marketing",
      false,
    );
    expect(effectiveFlags(flags).coupons).toBe(false);
    expect(effectiveFlags({ ...flags, marketing: true })).toMatchObject({
      coupons: true,
      deals: false,
    });
    expect(() => updateFeatures(flags, "deals", true)).toThrow();
    expect(
      command.safeParse({
        action: "flag",
        key: "security_core",
        enabled: false,
      }).success,
    ).toBe(false);
    expect(featureForPath("/checkout/upi")).toBe("upi_qr");
    expect(featureForPath("/account/orders/old")).toBeUndefined();
  });
  it("rejects cross origin mutations and missing POS authentication", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(localMode()).toBe(false);
    await expect(
      readBody(
        new Request("https://invalid.example", {
          method: "POST",
          headers: { origin: "https://other.example" },
        }),
      ),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      feed(new Request("https://invalid.example")),
    ).rejects.toMatchObject({ status: 401 });
  });
  it("does not return access hashes or accept changes from a viewer", () => {
    const { state, links, assign } = assignment();
    expect(JSON.stringify(view(state))).not.toContain("Hash");
    expect(() => apply(state, assign)).toThrow();
    expect(() =>
      live(state, {
        action: "status",
        stage: "accepted",
        token: links.customer,
      }),
    ).toThrow();
    expect(() =>
      live(state, { action: "status", stage: "delivered", token: links.rider }),
    ).toThrow();
    expect(() =>
      apply(state, { action: "flag", key: "partners", enabled: false }),
    ).toThrow();
    expect(
      liveCommand.safeParse({
        action: "watch",
        token: links.customer,
        rider: true,
      }).success,
    ).toBe(false);
  });
  it("limits location sharing to a running assignment and stops after delivery", () => {
    const { state, links } = assignment(),
      token = links.rider;
    const time = Date.now();
    const fix = {
      action: "locate",
      lat: 23.02,
      lng: 72.57,
      accuracy: 6,
      time,
      token,
    } as const;
    expect(() => live(state, fix)).toThrow();
    live(state, { action: "status", stage: "accepted", token });
    live(state, { action: "status", stage: "on_route", token });
    live(state, fix, time);
    expect(() => live(state, fix, time)).toThrow();
    const watch = { action: "watch", token: links.customer } as const;
    expect(live(state, watch, time).fix?.lat).toBe(23.02);
    expect(live(state, watch, time + 90001).fix).toBeNull();
    apply(state, { action: "flag", key: "tracking", enabled: false });
    expect(live(state, watch).fix).toBeNull();
    expect(() => live(state, { ...fix, time: time + 1 })).toThrow();
    live(state, { action: "status", stage: "delivered", token });
    expect(() => live(state, fix)).toThrow();
  });
  it("revokes links on replacement and expiry", () => {
    const { state, links } = assignment();
    const trip = state.dispatch.trips[0],
      again = apply(state, { action: "links", id: trip.id })!;
    expect(() =>
      live(state, { action: "watch", token: links.customer }),
    ).toThrow();
    expect(() =>
      live(state, { action: "watch", token: again.rider }, trip.expires),
    ).toThrow();
  });
  it("handles quoted CSV and rejects duplicates, bad stock, unsafe names and ambiguous columns", () => {
    const text = 'SKU,Name,Price,Stock,Barcode\nA1,"Rice, 1 kg",55.50,9,00123';
    const parse = (x: string) => {
      const matrix = csvMatrix(x);
      return mappedRows(matrix, suggestMapping(matrix[0]));
    };
    expect(parse(text)[0]).toMatchObject({
      barcode: "00123",
      pricePaise: 5550,
      stock: 9,
    });
    for (const bad of [
      text + "\na1,Rice,5,4,889",
      text.replace(",9,", ",-1,"),
      text.replace("Rice", "=Rice"),
      text.replace("Name", "Stock"),
    ])
      expect(() => parse(bad)).toThrow();
  });
  it("filters the configured GoFrugal outlet, requires authority handoff", () => {
    const data = {
      items: [
        {
          locationId: 22,
          itemId: 14,
          itemName: "Oil",
          stock: [{ salePrice: 89.5, stock: 10 }],
        },
      ],
    };
    const items = fromGoFrugal(data, "22");
    expect(items[0]).toMatchObject({ pricePaise: 8950, sku: "14" });
    expect(() => fromGoFrugal(data, "23")).toThrow();
    const state = fixture();
    apply(state, { action: "pos", source: "GoFrugal", items });
    expect(() =>
      apply(state, { action: "flag", key: "pos", enabled: false }),
    ).toThrow();
    expect(() =>
      apply(state, { action: "pos", source: "other", items }),
    ).toThrow();
    apply(state, { action: "disconnect" });
    expect(state.pos.items).toEqual(items);
  });
});
