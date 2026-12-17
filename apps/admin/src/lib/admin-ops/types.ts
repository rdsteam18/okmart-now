import type { LocalizedAdminText } from "../admin/types";

export type AdminProductStatus = "draft" | "active" | "archived";
export type AdminSaleType = "packaged" | "weighted";

export interface AdminProductImage {
  id: string;
  url: string;
  alt: string;
  source: "cloudinary_demo" | "external_url";
}

export interface AdminBatchRecord {
  id: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  recalled?: boolean;
}

export interface AdminVariantRecord {
  id: string;
  sku: string;
  barcode: string;
  label: string;
  unitLabel: string;
  mrpPaise: number;
  sellingPricePaise: number;
  stockOnHand: number;
  stockReserved: number;
  lowStockThreshold: number;
  batches: AdminBatchRecord[];
}

export interface AdminProductDetails {
  ingredients?: string;
  nutritionSummary?: string;
  allergens?: string;
  storageInstructions?: string;
  manufacturer?: string;
  countryOfOrigin?: string;
  shelfLife?: string;
  returnEligible: boolean;
}

export interface AdminProductSeo {
  metaTitle?: string;
  metaDescription?: string;
}

export interface AdminProductRecord {
  id: string;
  slug: string;
  name: LocalizedAdminText;
  description: LocalizedAdminText;
  categoryId: string;
  brandId?: string;
  status: AdminProductStatus;
  saleType: AdminSaleType;
  weightedUnitLabel?: string;
  minWeightGrams?: number;
  maxWeightGrams?: number;
  stepWeightGrams?: number;
  hsnCode?: string;
  gstRatePercent?: number;
  images: AdminProductImage[];
  details: AdminProductDetails;
  seo: AdminProductSeo;
  variants: AdminVariantRecord[];
  referencedInOrders: boolean;
}

export interface AdminCategoryNode {
  id: string;
  name: LocalizedAdminText;
  slug: string;
  parentId: string | null;
  displayOrder: number;
  imageUrl?: string;
  visible: boolean;
}

export interface AdminBrandRecord {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  visible: boolean;
}

export type AdminInventoryMode = "independent" | "external_pos";

export type AdminLedgerKind =
  | "inward"
  | "adjustment"
  | "writeoff"
  | "count"
  | "reserve"
  | "release"
  | "recall";

export interface AdminInventoryLedgerEntry {
  id: string;
  timestamp: string;
  productId: string;
  variantId: string;
  productName: LocalizedAdminText;
  variantLabel: string;
  kind: AdminLedgerKind;
  delta: number;
  resultingOnHand: number;
  resultingAvailable: number;
  reason: string;
  batchNumber?: string;
  expiryDate?: string;
  actorRole: string;
}

export type AdminOrderLifecycleStatus =
  | "placed"
  | "awaiting_payment"
  | "accepted"
  | "picking"
  | "packing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type AdminPaymentStatus =
  | "pending"
  | "submitted_utr"
  | "verified"
  | "failed"
  | "partially_refunded"
  | "refunded"
  | "khata_posted";

export type AdminPaymentMethod = "cod" | "upi" | "razorpay" | "khata";
export type AdminFulfillmentMethod = "delivery" | "pickup";

export interface AdminOrderItemRecord {
  id: string;
  productId: string;
  variantId: string;
  sku: string;
  historicalName: LocalizedAdminText;
  historicalUnitLabel: string;
  historicalUnitPricePaise: number;
  requestedQty: number;
  fulfilledQty: number;
  pickedBatchNumber?: string;
  saleType: AdminSaleType;
  estimatedGrams?: number;
  actualGrams?: number;
  weightAdjustmentReason?: string;
}

export interface AdminOrderEventRecord {
  id: string;
  timestamp: string;
  status: AdminOrderLifecycleStatus;
  note: string;
  actor: string;
}

export interface AdminSubstitutionRecord {
  id: string;
  orderItemId: string;
  originalProductName: string;
  proposedProductId: string;
  proposedName: string;
  proposedQtyLabel: string;
  priceDiffPaise: number;
  customerApprovalStatus: "pending" | "approved" | "rejected";
  reason: string;
}

export interface AdminOrderRecord {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerPhoneMasked: string;
  addressLine: string;
  deliveryInstructions?: string;
  fulfillmentMethod: AdminFulfillmentMethod;
  deliverySlot: string;
  dateBucket: "today" | "7d" | "30d";
  status: AdminOrderLifecycleStatus;
  paymentStatus: AdminPaymentStatus;
  paymentMethod: AdminPaymentMethod;
  createdAt: string;
  items: AdminOrderItemRecord[];
  events: AdminOrderEventRecord[];
  subtotalPaise: number;
  deliveryFeePaise: number;
  discountPaise: number;
  totalPaise: number;
  paidPaise: number;
  refundedPaise: number;
  substitution?: AdminSubstitutionRecord;
}

export interface AdminPaymentRecord {
  id: string;
  reference: string;
  orderId: string;
  orderReference: string;
  customerName: string;
  method: AdminPaymentMethod;
  amountPaise: number;
  refundedPaise: number;
  status: AdminPaymentStatus;
  attempts: number;
  submittedUtr?: string;
  reconciled: boolean;
  createdAt: string;
}

export type AdminRequestKind = "cancellation" | "return" | "replacement";
export type AdminRequestStatus = "pending" | "approved" | "rejected";
export type AdminRefundEligibility =
  "pending" | "eligible" | "not_applicable" | "demo_processed";
export type AdminRestockDecision =
  "pending" | "restock" | "do_not_restock_damaged_expired";

export interface AdminReturnRequestRecord {
  id: string;
  kind: AdminRequestKind;
  orderId: string;
  orderReference: string;
  customerName: string;
  itemName: string;
  requestedQty: number;
  eligibleQty: number;
  reason: string;
  isDamagedOrExpired: boolean;
  evidenceRef?: string;
  status: AdminRequestStatus;
  refundStatus: AdminRefundEligibility;
  restockDecision: AdminRestockDecision;
  refundAmountPaise: number;
  timeline: { timestamp: string; note: string }[];
}

export interface AdminCustomerRecord {
  id: string;
  name: string;
  maskedEmail: string;
  maskedPhone: string;
  status: "active" | "suspended";
  verificationStatus: "verified" | "pending";
  addressesCount: number;
  savedAreas: string[];
  ordersCount: number;
  totalSpentPaise: number;
  khataAccountId?: string;
  notes: string[];
}

export type AdminKhataStatus =
  "pending_approval" | "active" | "suspended" | "rejected";

export interface AdminKhataTransaction {
  id: string;
  timestamp: string;
  kind: "credit_charge" | "repayment" | "limit_change" | "adjustment";
  amountPaise: number;
  resultingBalancePaise: number;
  note: string;
  verified: boolean;
}

export interface AdminKhataAccountRecord {
  id: string;
  customerId: string;
  customerName: string;
  status: AdminKhataStatus;
  creditLimitPaise: number;
  outstandingPaise: number;
  dueDate: string;
  transactions: AdminKhataTransaction[];
}

export interface BulkImportPreviewRow {
  rowNumber: number;
  sku: string;
  nameEn: string;
  categorySlug: string;
  brandSlug: string;
  mrpPaise: number;
  sellingPricePaise: number;
  stockOnHand: number;
  errors: string[];
}

export interface BulkImportValidationSummary {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  duplicateSkus: string[];
  truncatedByLimit: boolean;
  rows: BulkImportPreviewRow[];
}

export interface AdminOpsSnapshot {
  products: AdminProductRecord[];
  categories: AdminCategoryNode[];
  brands: AdminBrandRecord[];
  inventoryMode: AdminInventoryMode;
  posAuthorityLabel: string;
  posLastSyncLabel: string;
  ledger: AdminInventoryLedgerEntry[];
  orders: AdminOrderRecord[];
  payments: AdminPaymentRecord[];
  returns: AdminReturnRequestRecord[];
  customers: AdminCustomerRecord[];
  khataAccounts: AdminKhataAccountRecord[];
}
