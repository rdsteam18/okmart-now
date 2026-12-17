export type AdminLocale = "en" | "hi";

export interface LocalizedAdminText {
  en: string;
  hi: string;
}

export type AdminPermission =
  | "dashboard:view"
  | "orders:manage"
  | "catalog:manage"
  | "inventory:manage"
  | "customers:manage"
  | "payments:verify"
  | "khata:manage"
  | "delivery:manage"
  | "marketing:manage"
  | "procurement:manage"
  | "expenses:manage"
  | "reports:view"
  | "settings:manage"
  | "staff:manage"
  | "security:view"
  | "integrations:manage";

export type AdminRoleId = "owner" | "manager" | "packer" | "custom";

export interface AdminRoleDefinition {
  id: AdminRoleId;
  name: LocalizedAdminText;
  description: LocalizedAdminText;
  permissions: AdminPermission[];
}

export type StoreOperatingStatus = "open" | "busy" | "closed" | "maintenance";

export type AdminNavSectionId =
  "operations" | "catalog" | "finance" | "store" | "system";

export interface AdminModuleFlags {
  orders: boolean;
  catalog: boolean;
  inventory: boolean;
  customers: boolean;
  payments: boolean;
  khata: boolean;
  delivery: boolean;
  marketing: boolean;
  procurement: boolean;
  expenses: boolean;
  reports: boolean;
  settings: boolean;
  staff: boolean;
  security: boolean;
  integrations: boolean;
}

export type AdminNavItemId =
  | "dashboard"
  | "orders"
  | "products"
  | "categories"
  | "brands"
  | "inventory"
  | "customers"
  | "payments"
  | "khata"
  | "delivery"
  | "coupons"
  | "homepage"
  | "suppliers"
  | "expenses"
  | "reports"
  | "branding"
  | "settings"
  | "modules"
  | "staff"
  | "security"
  | "integrations";

export interface AdminNavItem {
  id: AdminNavItemId;
  href: string;
  section: AdminNavSectionId;
  requiredPermission: AdminPermission;
  moduleKey?: keyof AdminModuleFlags;
  plannedPhase?: "B3.8" | "B3.9" | "B3.10";
}

export type AdminDateRange = "today" | "7d" | "30d";

export type DashboardWidgetId =
  | "today_revenue"
  | "total_orders"
  | "pending_orders"
  | "completed_orders"
  | "aov"
  | "new_customers"
  | "low_stock"
  | "out_of_stock"
  | "expiring_inventory"
  | "pending_payments"
  | "khata_outstanding"
  | "sales_trend"
  | "recent_orders"
  | "top_products"
  | "inventory_alerts"
  | "quick_actions";

export interface DashboardWidgetConfig {
  id: DashboardWidgetId;
  visible: boolean;
  order: number;
}

export type AdminNotificationKind =
  | "new_order"
  | "low_stock"
  | "expiry"
  | "payment_verification"
  | "return_request"
  | "khata_alert";

export interface AdminNotificationItem {
  id: string;
  kind: AdminNotificationKind;
  title: LocalizedAdminText;
  description: LocalizedAdminText;
  href: string;
  timestampLabel: string;
  unread: boolean;
  isSyntheticDemo: true;
}

export interface AdminRecentOrderRow {
  id: string;
  reference: string;
  customerLabel: string;
  statusLabel: LocalizedAdminText;
  totalPaise: number;
  paymentStateLabel: LocalizedAdminText;
}

export interface AdminTopProductRow {
  id: string;
  name: LocalizedAdminText;
  unitsSoldLabel: string;
  revenuePaise: number;
}

export interface AdminInventoryAlertRow {
  id: string;
  productName: LocalizedAdminText;
  issueType: "low_stock" | "out_of_stock" | "expiring";
  detailLabel: LocalizedAdminText;
}

export interface AdminSalesTrendPoint {
  label: string;
  revenuePaise: number;
}

export interface AdminDashboardSnapshot {
  range: AdminDateRange;
  revenuePaise: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  averageOrderValuePaise: number;
  newCustomers: number;
  lowStockCount: number;
  outOfStockCount: number;
  expiringCount: number;
  pendingPaymentCount: number;
  khataOutstandingPaise: number;
  salesTrend: AdminSalesTrendPoint[];
  recentOrders: AdminRecentOrderRow[];
  topProducts: AdminTopProductRow[];
  inventoryAlerts: AdminInventoryAlertRow[];
}

export interface AdminMerchantConfig {
  isDemoConfig: boolean;
  merchantName: string;
  storefrontPreviewUrl: string;
  operatingStatus: StoreOperatingStatus;
  modules: AdminModuleFlags;
  defaultWidgets: DashboardWidgetConfig[];
}
