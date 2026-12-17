import type {
  BillSummary,
  CheckoutAddress,
  FulfillmentMethod,
  PaymentMethodId,
  ServiceabilityOutcome,
  SubstitutionPreference,
} from "./types";

/**
 * Typed service contracts aligned with planned Phase B4 backend REST APIs.
 * No database calls or real transactions are performed in Phase B3.5.
 */
export interface CartUpdateLineRequest {
  productId: string;
  variantId: string;
  quantity: number;
  requestedGrams?: number;
  substitution?: SubstitutionPreference;
}

export interface CouponValidationRequest {
  code: string;
  existingCodes: string[];
  subtotalPaise: number;
}

export interface ServiceabilityCheckRequest {
  pincode: string;
  fulfillmentMethod: FulfillmentMethod;
  subtotalPaise: number;
}

export interface CheckoutQuoteRequest {
  lines: CartUpdateLineRequest[];
  couponCodes: string[];
  addressId?: string;
  pincode?: string;
  fulfillmentMethod: FulfillmentMethod;
  slotId?: string;
}

export interface CheckoutQuoteResponse {
  authoritative: boolean;
  quoteId: string;
  bill: BillSummary;
  serviceability: ServiceabilityOutcome;
  expiresAtIso: string;
}

export interface StockReservationRequest {
  quoteId: string;
  idempotencyKey: string;
}

export interface OrderPlacementRequest {
  quoteId: string;
  idempotencyKey: string;
  address: CheckoutAddress;
  fulfillmentMethod: FulfillmentMethod;
  slotId?: string;
  deliveryInstructions?: string;
  contactlessDelivery?: boolean;
  paymentMethod: PaymentMethodId;
}

export interface PaymentInitiationRequest {
  orderId: string;
  paymentMethod: PaymentMethodId;
  idempotencyKey: string;
}

export interface PaymentVerificationRequest {
  orderId: string;
  paymentMethod: PaymentMethodId;
  utrReference?: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
}

export interface CheckoutStatusResponse {
  orderId?: string;
  orderStatus:
    "pending_submission" | "pending_verification" | "confirmed" | "rejected";
  paymentStatus: "unpaid" | "pending" | "verified" | "failed";
}
