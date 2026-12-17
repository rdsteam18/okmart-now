import type {
  AdminDashboardSnapshot,
  AdminDateRange,
  AdminMerchantConfig,
  AdminNotificationItem,
  AdminRoleDefinition,
} from "../admin/types";
import {
  ADMIN_DEMO_ROLES,
  DEMO_ADMIN_DASHBOARD_SNAPSHOTS,
  DEMO_ADMIN_MERCHANT_CONFIG,
  DEMO_ADMIN_NOTIFICATIONS,
  UNCONFIGURED_ADMIN_MERCHANT_CONFIG,
} from "../data/demo-admin";

export interface AdminAdapterData {
  isDemoMode: boolean;
  config: AdminMerchantConfig;
  roles: AdminRoleDefinition[];
  snapshots: Record<AdminDateRange, AdminDashboardSnapshot>;
  notifications: AdminNotificationItem[];
}

const EMPTY_SNAPSHOT: AdminDashboardSnapshot = {
  range: "today",
  revenuePaise: 0,
  totalOrders: 0,
  pendingOrders: 0,
  completedOrders: 0,
  averageOrderValuePaise: 0,
  newCustomers: 0,
  lowStockCount: 0,
  outOfStockCount: 0,
  expiringCount: 0,
  pendingPaymentCount: 0,
  khataOutstandingPaise: 0,
  salesTrend: [],
  recentOrders: [],
  topProducts: [],
  inventoryAlerts: [],
};

/**
 * Server-side Admin configuration & demo data adapter.
 * Production builds without OKMART_ALLOW_DEMO_CATALOG="true" never expose demo metrics or actions.
 */
export function getAdminAdapterData(): AdminAdapterData {
  const isDemoMode =
    process.env.NODE_ENV !== "production" ||
    process.env.OKMART_ALLOW_DEMO_CATALOG === "true";

  if (!isDemoMode) {
    return {
      isDemoMode: false,
      config: UNCONFIGURED_ADMIN_MERCHANT_CONFIG,
      roles: ADMIN_DEMO_ROLES,
      snapshots: {
        today: EMPTY_SNAPSHOT,
        "7d": { ...EMPTY_SNAPSHOT, range: "7d" },
        "30d": { ...EMPTY_SNAPSHOT, range: "30d" },
      },
      notifications: [],
    };
  }

  return {
    isDemoMode: true,
    config: DEMO_ADMIN_MERCHANT_CONFIG,
    roles: ADMIN_DEMO_ROLES,
    snapshots: DEMO_ADMIN_DASHBOARD_SNAPSHOTS,
    notifications: DEMO_ADMIN_NOTIFICATIONS,
  };
}
