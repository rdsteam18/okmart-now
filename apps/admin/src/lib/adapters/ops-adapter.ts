import { localStock } from "@okmart/db/server";
import type { AdminOpsSnapshot } from "../admin-ops/types";
import {
  DEMO_ADMIN_OPS_SNAPSHOT,
  EMPTY_ADMIN_OPS_SNAPSHOT,
} from "../data/demo-ops";

export interface AdminOpsAdapterResult {
  isDemoMode: boolean;
  snapshot: AdminOpsSnapshot;
}

/**
 * Server-side operations data adapter for B3.9 catalog, inventory, orders,
 * payments, customers, and Khata administration.
 * Never exposes demo fixtures in unflagged production builds.
 */
export function getAdminOpsData(): AdminOpsAdapterResult {
  const isDemoMode =
    process.env.NODE_ENV !== "production" ||
    process.env.OKMART_ALLOW_DEMO_CATALOG === "true";

  if (!isDemoMode) {
    return {
      isDemoMode: false,
      snapshot: EMPTY_ADMIN_OPS_SNAPSHOT,
    };
  }

  const stock = localStock();
  const snapshot = stock
    ? {
        ...DEMO_ADMIN_OPS_SNAPSHOT,
        inventoryMode: "external_pos" as const,
        posAuthorityLabel: "External POS · " + stock.source,
        products: DEMO_ADMIN_OPS_SNAPSHOT.products.map((product) => ({
          ...product,
          variants: product.variants.map((v) => {
            const row = stock.match(v.sku, v.barcode);
            return {
              ...v,
              stockOnHand: row?.stock ?? 0,
              sellingPricePaise: row?.pricePaise ?? v.sellingPricePaise,
            };
          }),
        })),
      }
    : DEMO_ADMIN_OPS_SNAPSHOT;
  return {
    isDemoMode: true,
    snapshot,
  };
}
