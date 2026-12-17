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

  return {
    isDemoMode: true,
    snapshot: DEMO_ADMIN_OPS_SNAPSHOT,
  };
}
