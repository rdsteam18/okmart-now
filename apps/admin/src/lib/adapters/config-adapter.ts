import type { AdminConfigSnapshot } from "../admin-config/types";
import {
  DEMO_ADMIN_CONFIG_SNAPSHOT,
  EMPTY_ADMIN_CONFIG_SNAPSHOT,
} from "../data/demo-config";

export interface AdminConfigAdapterResult {
  isDemoMode: boolean;
  snapshot: AdminConfigSnapshot;
}

export function getAdminConfigData(): AdminConfigAdapterResult {
  const isDemoMode =
    process.env.NODE_ENV !== "production" ||
    process.env.OKMART_ALLOW_DEMO_CATALOG === "true";

  if (!isDemoMode) {
    return {
      isDemoMode: false,
      snapshot: EMPTY_ADMIN_CONFIG_SNAPSHOT,
    };
  }

  return {
    isDemoMode: true,
    snapshot: DEMO_ADMIN_CONFIG_SNAPSHOT,
  };
}
