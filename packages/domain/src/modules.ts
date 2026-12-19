export const featureLabels = {
  catalog: "Online Catalog",
  inventory: "Online Inventory & Ledger",
  orders: "Orders & Returns",
  customers: "Customers",
  payments: "Payments",
  khata: "Customer Khata Credit",
  delivery: "Delivery Zones & Slots",
  marketing: "Coupons, Banners & Deals",
  procurement: "Suppliers & purchases",
  expenses: "Expenses",
  reports: "Reports",
  wishlist: "Wishlist",
  coupons: "Coupon entry",
  deals: "Offers & daily deals",
  banners: "Promotional banners",
  recommendations: "Recommendations",
  brands: "Brand directory",
  hindi: "Hindi",
  cod: "Cash on delivery",
  upi_qr: "Manual UPI QR",
  razorpay: "Razorpay",
  scheduled: "Scheduled delivery",
  instant: "Instant delivery",
  pickup: "Self-pickup",
  partners: "Delivery partners",
  tracking: "Live map tracking",
  pos: "External POS sync",
} as const;
export type Feature = keyof typeof featureLabels;
export type Flags = Record<Feature, boolean>;
export const features = Object.keys(featureLabels) as Feature[];
export const defaultFlags = Object.fromEntries(
  features.map((k) => [k, !["tracking", "partners", "pos"].includes(k)]),
) as Flags;
export const dependencies: Partial<Record<Feature, Feature[]>> = {
  inventory: ["catalog"],
  orders: ["catalog"],
  payments: ["orders"],
  khata: ["orders", "customers", "payments"],
  delivery: ["orders"],
  marketing: ["catalog"],
  wishlist: ["catalog"],
  coupons: ["marketing"],
  deals: ["marketing"],
  banners: ["marketing"],
  recommendations: ["catalog"],
  brands: ["catalog"],
  cod: ["payments"],
  upi_qr: ["payments"],
  razorpay: ["payments"],
  scheduled: ["delivery"],
  instant: ["delivery"],
  pickup: ["orders"],
  partners: ["delivery"],
  tracking: ["partners"],
  pos: ["inventory"],
};
export function effectiveFlags(source: Flags): Flags {
  const resolved = { ...source };
  function active(k: Feature): boolean {
    return source[k] && (dependencies[k] ?? []).every(active);
  }
  for (const k of features) resolved[k] = active(k);
  return resolved;
}
export function featureForPath(path: string): Feature | undefined {
  const root = path.split("/")[1];
  if (["category", "categories", "product", "search"].includes(root))
    return "catalog";
  if (["brands", "brand"].includes(root)) return "brands";
  if (root === "offers") return "deals";
  if (root === "cart" || root === "checkout")
    return path === "/checkout/upi" ? "upi_qr" : "orders";
  if (path.startsWith("/account/wishlist")) return "wishlist";
  if (path.startsWith("/account/khata")) return "khata";
}
export type Partner = { id: string; name: string; active: boolean };
export type PositionFix = {
  lat: number;
  lng: number;
  accuracy: number;
  time: number;
};
export type TripStage =
  "assigned" | "accepted" | "on_route" | "delivered" | "cancelled";
export type Trip = {
  id: string;
  ref: string;
  partnerId: string;
  stage: TripStage;
  expires: number;
  fix: PositionFix | null;
};
export const nextStage: Partial<Record<TripStage, TripStage>> = {
  assigned: "accepted",
  accepted: "on_route",
  on_route: "delivered",
};
export function running(trip: Trip, now = Date.now()) {
  return trip.expires > now && !!nextStage[trip.stage];
}
export type InventoryItem = {
  sku: string;
  name: string;
  barcode: string;
  pricePaise: number;
  stock: number;
};
export type MerchantView = {
  version: number;
  flags: Flags;
  partners: Partner[];
  trips: Trip[];
  pos: {
    source: string;
    updated: number;
    items: InventoryItem[];
    connected: boolean;
    publish?: boolean;
  };
  demo: boolean;
  canPull: boolean;
};
export function updateFeatures(flags: Flags, key: Feature, enabled: boolean) {
  if (!Object.hasOwn(featureLabels, key)) throw Error("Unknown feature");
  if (enabled) {
    const current = effectiveFlags(flags);
    const missing = dependencies[key]?.find((k) => !current[k]);
    if (missing) throw Error("Enable " + featureLabels[missing] + " first");
  }
  return { ...flags, [key]: enabled };
}
