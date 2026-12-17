import type { LocalizedText } from "../catalog/types";
import type {
  CheckoutAddress,
  FulfillmentMethod,
  PaymentMethodId,
} from "../checkout/types";

export type OrderStatus =
  | "placed"
  | "awaiting_verification"
  | "accepted"
  | "picking"
  | "packing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export type PaymentStatus =
  | "pending"
  | "verification_required"
  | "authorized"
  | "paid"
  | "failed"
  | "cancelled"
  | "partially_refunded"
  | "refunded";

export type OrderFilterCategory =
  "all" | "active" | "delivered" | "cancelled" | "returns";

export type OrderDateFilter = "all" | "last_30_days" | "older";

export interface OrderItemSnapshot {
  id: string;
  productId: string;
  variantId: string;
  slug: string;
  historicalName: LocalizedText;
  historicalUnitText: string;
  /** Integer paise price captured at historical order time (never derived from current catalog). */
  historicalUnitPricePaise: number;
  imageSrc: string;
  saleType: "packaged" | "weighted";
  requestedQuantity: number;
  fulfilledQuantity: number;
  requestedGrams?: number;
  fulfilledGrams?: number;
  previouslyReturnedQuantity: number;
  eligibleForReturn: boolean;
  lineTotalPaise: number;
}

export interface OrderEventRecord {
  id: string;
  stageKey:
    | "placed"
    | "accepted"
    | "picking_packing"
    | "ready"
    | "out_for_delivery"
    | "delivered"
    | "cancelled"
    | "rejected"
    | "delayed";
  title: LocalizedText;
  description?: LocalizedText;
  timestampLabel?: string;
  completed: boolean;
  current: boolean;
  pending?: boolean;
}

export interface OrderAdjustmentRecord {
  id: string;
  reason: LocalizedText;
  /** Signed integer paise delta (e.g. negative for weighted short-supply adjustment). */
  amountPaise: number;
}

export interface RefundRecord {
  id: string;
  amountPaise: number;
  status: "pending" | "processed" | "failed";
  methodLabel: LocalizedText;
  reference?: string;
  timestampLabel?: string;
}

export interface SubstitutionProposal {
  id: string;
  orderItemId: string;
  originalProductId: string;
  originalName: LocalizedText;
  originalVariantLabel: string;
  originalQuantity: number;
  originalPricePaise: number;
  proposedProductId: string;
  proposedVariantId: string;
  proposedName: LocalizedText;
  proposedVariantLabel: string;
  proposedQuantity: number;
  proposedPricePaise: number;
  reason: LocalizedText;
  deadlineLabel?: string;
  status: "pending" | "approved" | "rejected" | "expired";
}

export interface CancellationRequestRecord {
  reasonCode: string;
  note?: string;
  status: "pending" | "approved" | "rejected";
  refundEligibilityLabel: LocalizedText;
  requestedAtLabel: string;
}

export interface ReturnRequestItemInput {
  orderItemId: string;
  quantity: number;
  reasonCode: string;
  resolution: "return" | "replacement";
}

export interface ReturnRequestRecord {
  id: string;
  items: ReturnRequestItemInput[];
  customerNote?: string;
  evidenceFileName?: string;
  status: "pending" | "approved" | "rejected";
  requestedAtLabel: string;
}

export interface OrderInvoiceRecord {
  available: boolean;
  invoiceReference: string;
  issuedDateLabel: string;
  isDemoNotTaxInvoice: true;
  merchantName: string;
  gstConfigured: boolean;
  taxBreakdown: Array<{ label: LocalizedText; amountPaise: number }>;
  itemsSubtotalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  otherFeePaise: number;
  totalPaise: number;
}

export interface OrderRecord {
  id: string;
  orderReference: string;
  customerId: string;
  createdAtIso: string;
  createdAtLabel: string;
  recentBucket: "last_30_days" | "older";
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethodId;
  utrReference?: string;
  fulfillmentMethod: FulfillmentMethod;
  deliverySlotLabel?: LocalizedText;
  estimatedWindowLabel?: LocalizedText;
  deliveryDelayNote?: LocalizedText;
  lastUpdatedLabel: string;
  addressSnapshot: CheckoutAddress;
  deliveryInstructions?: string;
  items: OrderItemSnapshot[];
  events: OrderEventRecord[];
  adjustments: OrderAdjustmentRecord[];
  refunds: RefundRecord[];
  substitutions: SubstitutionProposal[];
  cancellationRequest?: CancellationRequestRecord;
  returnRequests: ReturnRequestRecord[];
  invoice: OrderInvoiceRecord;
  pricing: {
    subtotalPaise: number;
    mrpSavingsPaise: number;
    discountPaise: number;
    deliveryFeePaise: number;
    smallCartFeePaise: number;
    additionalFeePaise: number;
    totalPaise: number;
  };
  policy: {
    cancellationAllowed: boolean;
    returnAllowed: boolean;
    substitutionEnabled: boolean;
  };
  isSyntheticDemo: true;
}

export interface OrderModuleConfig {
  isDemoConfig: boolean;
  returnsEnabled: boolean;
  cancellationEnabled: boolean;
  substitutionEnabled: boolean;
  invoiceEnabled: boolean;
  pickupEnabled: boolean;
  configuredCancellationReasons: Array<{ code: string; label: LocalizedText }>;
  configuredReturnReasons: Array<{ code: string; label: LocalizedText }>;
}

export type BuyAgainItemStatus =
  | "added"
  | "price_changed"
  | "unavailable_product"
  | "discontinued_variant"
  | "quantity_adjusted";

export interface BuyAgainItemOutcome {
  status: BuyAgainItemStatus;
  productId: string;
  variantId: string;
  name: LocalizedText;
  historicalPricePaise: number;
  currentPricePaise?: number;
  requestedQty: number;
  addedQty: number;
}

export interface BuyAgainSummary {
  orderId: string;
  orderReference: string;
  outcomes: BuyAgainItemOutcome[];
  addedCount: number;
  skippedCount: number;
}
