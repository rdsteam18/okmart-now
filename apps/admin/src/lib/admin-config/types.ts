import type { ThemeConfigInput } from "@okmart/ui";
import type {
  AdminModuleFlags,
  AdminPermission,
  AdminRoleId,
  LocalizedAdminText,
  StoreOperatingStatus,
} from "../admin/types";

export interface AdminOperatingHour {
  day: string;
  openTime: string;
  closeTime: string;
  closed: boolean;
}

export interface AdminHolidayEntry {
  id: string;
  date: string;
  label: string;
  closedAllDay: boolean;
}

export interface AdminStoreSettings {
  merchantName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  businessAddress: string;
  fssaiNumber: string;
  gstin: string;
  gstEnabled: boolean;
  currency: "INR";
  timezone: "Asia/Kolkata";
  operatingStatus: StoreOperatingStatus;
  rainSurgeEnabled: boolean;
  rainSurgeFeePaise: number;
  minOrderPaise: number;
  deliveryInstructionsDefault: string;
  returnPolicyText: string;
  cancellationPolicyText: string;
  termsText: string;
  privacyText: string;
  operatingHours: AdminOperatingHour[];
  holidays: AdminHolidayEntry[];
}

export interface AdminThemeVersionRecord {
  id: string;
  versionLabel: string;
  publishedAt: string;
  target: "storefront" | "admin";
  config: ThemeConfigInput;
}

export type HomepageSectionType =
  | "hero_carousel"
  | "promo_banner"
  | "category_grid"
  | "daily_deals"
  | "product_collection"
  | "best_sellers"
  | "buy_again"
  | "brand_collection"
  | "recommendations"
  | "merchant_benefits";

export interface AdminHomepageSectionConfig {
  id: string;
  type: HomepageSectionType;
  title: LocalizedAdminText;
  subtitle: LocalizedAdminText;
  enabled: boolean;
  order: number;
  layoutVariant: "grid" | "carousel" | "banner";
  itemLimit: number;
  targetRef?: string;
  viewAllHref?: string;
}

export interface AdminHomepageVersionRecord {
  id: string;
  versionLabel: string;
  publishedAt: string;
  sections: AdminHomepageSectionConfig[];
}

export interface AdminBannerRecord {
  id: string;
  title: LocalizedAdminText;
  subtitle: LocalizedAdminText;
  ctaLabel: LocalizedAdminText;
  desktopImageUrl: string;
  mobileImageUrl?: string;
  animatedAsset: boolean;
  destinationHref: string;
  displayOrder: number;
  visible: boolean;
  archived: boolean;
  startDate?: string;
  endDate?: string;
}

export interface AdminCouponRecord {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise: number;
  eligibilityScope: "all" | "category" | "product";
  targetId?: string;
  firstOrderOnly: boolean;
  usageLimit: number;
  perCustomerLimit: number;
  redemptionsCount: number;
  stackable: boolean;
  startDate: string;
  endDate: string;
  enabled: boolean;
}

export interface AdminDailyDealRecord {
  id: string;
  productId: string;
  title: string;
  dealPricePaise: number;
  active: boolean;
  featuredCollectionTag: string;
}

export interface AdminDeliveryZoneRecord {
  id: string;
  name: string;
  zoneType: "pincode" | "radius" | "geofence";
  pincodes: string[];
  radiusKm?: number;
  geofenceSummary?: string;
  feeModel: "fixed" | "distance" | "order_value";
  fixedFeePaise: number;
  distancePerKmPaise?: number;
  freeDeliveryThresholdPaise?: number;
  smallCartFeePaise: number;
  minOrderPaise: number;
  priority: number;
  active: boolean;
  isSyntheticDemo: true;
}

export interface AdminDeliverySlotRecord {
  id: string;
  label: string;
  fulfillmentType: "instant" | "scheduled" | "pickup";
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  active: boolean;
  respectOperatingHours: boolean;
  respectHolidays: boolean;
  pickupLocation?: string;
}

export interface AdminSupplierRecord {
  id: string;
  name: string;
  contactMasked: string;
  city: string;
  status: "active" | "archived";
}

export interface AdminPurchaseEntryRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  invoiceRef: string;
  purchaseDate: string;
  productId: string;
  variantId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitCostPaise: number;
  batchNumber?: string;
  expiryDate?: string;
  stockInwarded: boolean;
}

export type AdminExpenseCategory =
  "packaging" | "delivery_fuel" | "utilities" | "rent" | "maintenance" | "misc";

export interface AdminExpenseRecord {
  id: string;
  category: AdminExpenseCategory;
  amountPaise: number;
  date: string;
  description: string;
  reference?: string;
  status: "recorded" | "approved" | "voided";
}

export interface AdminFeatureModuleMeta {
  key:
    | keyof AdminModuleFlags
    | "security_core"
    | "v2_whatsapp"
    | "v2_gofrugal"
    | "v2_pos_bridge"
    | "v2_push"
    | "v3_rider_branch";
  label: string;
  releaseVersion: "V1" | "V2" | "V3";
  enabled: boolean;
  lockedMandatory?: boolean;
  dependsOn: (keyof AdminModuleFlags)[];
  requiredPermission: AdminPermission;
  healthLabel: string;
  lastUpdated: string;
}

export interface AdminStaffMemberRecord {
  id: string;
  name: string;
  maskedEmail: string;
  roleId: AdminRoleId;
  customPermissions?: AdminPermission[];
  status: "active" | "invited" | "suspended";
  mfaEnabled: boolean;
}

export interface AdminAuditLogRecord {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  severity: "info" | "warning" | "high_risk";
}

export interface AdminSessionRecord {
  id: string;
  deviceLabel: string;
  locationLabel: string;
  lastActive: string;
  current: boolean;
}

export interface AdminBackupRecord {
  id: string;
  timestamp: string;
  scope: string;
  health: "healthy" | "degraded";
  note: string;
}

export interface AdminIntegrationCardRecord {
  id: string;
  name: string;
  releaseScope: "V1" | "V2";
  category: string;
  status: "env_pending" | "configured_masked" | "planned_v2";
  maskedKeyHint?: string;
  requirementsSummary: string;
  capabilities: string[];
}

export type AdminReportTypeId =
  | "sales"
  | "orders"
  | "product_perf"
  | "category_perf"
  | "inventory"
  | "low_stock"
  | "expiry"
  | "stock_movements"
  | "payment_reconciliation"
  | "refunds"
  | "khata_balances"
  | "khata_transactions"
  | "purchases"
  | "expenses"
  | "gst_summary";

export interface AdminConfigSnapshot {
  storeSettings: AdminStoreSettings;
  storefrontThemeDraft: ThemeConfigInput;
  storefrontThemePublished: ThemeConfigInput;
  adminThemeDraft: ThemeConfigInput;
  adminThemePublished: ThemeConfigInput;
  themeHistory: AdminThemeVersionRecord[];
  homepageDraft: AdminHomepageSectionConfig[];
  homepagePublished: AdminHomepageSectionConfig[];
  homepageHistory: AdminHomepageVersionRecord[];
  banners: AdminBannerRecord[];
  coupons: AdminCouponRecord[];
  dailyDeals: AdminDailyDealRecord[];
  deliveryZones: AdminDeliveryZoneRecord[];
  deliverySlots: AdminDeliverySlotRecord[];
  suppliers: AdminSupplierRecord[];
  purchases: AdminPurchaseEntryRecord[];
  expenses: AdminExpenseRecord[];
  featureModulesMeta: AdminFeatureModuleMeta[];
  staffMembers: AdminStaffMemberRecord[];
  auditLogs: AdminAuditLogRecord[];
  adminSessions: AdminSessionRecord[];
  backups: AdminBackupRecord[];
  integrations: AdminIntegrationCardRecord[];
}
