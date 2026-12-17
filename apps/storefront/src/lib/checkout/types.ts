import type { LocalizedText } from "../catalog/types";

export type SubstitutionPreference =
  "contact_me" | "allow_alternatives" | "do_not_substitute";

export type CartItemResolvedStatus =
  | "available"
  | "low_stock"
  | "out_of_stock"
  | "missing_variant"
  | "unavailable_product"
  | "price_changed";

export interface ResolvedCartLine {
  key: string;
  productId: string;
  variantId: string;
  slug: string;
  categorySlug?: string;
  name: LocalizedText;
  unitText: string;
  snapshotUnitPricePaise: number;
  currentUnitPricePaise: number;
  currentMrpPaise?: number;
  imageSrc: string;
  quantity: number;
  isWeighted: boolean;
  requestedGrams?: number;
  status: CartItemResolvedStatus;
  lineSubtotalPaise: number;
  lineMrpSavingsPaise: number;
  substitution: SubstitutionPreference;
}

export interface CouponDefinition {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  discountType: "flat_paise" | "percent";
  discountValue: number; // paise for flat, integer 1..90 for percent
  maxDiscountPaise?: number;
  minOrderPaise: number;
  categorySlugs?: string[];
  stackable: boolean;
  expired?: boolean;
  isDemoCoupon: true;
}

export interface AppliedCouponSummary {
  code: string;
  discountPaise: number;
  stackable: boolean;
}

export type CouponRejectionReason =
  | "empty_code"
  | "invalid_code"
  | "expired"
  | "already_applied"
  | "minimum_order_not_met"
  | "category_ineligible"
  | "non_stackable_conflict"
  | "demo_disabled";

export interface CouponValidationOutcome {
  valid: boolean;
  reason?: CouponRejectionReason;
  coupon?: CouponDefinition;
  discountPaise: number;
  minOrderShortfallPaise?: number;
}

export type FulfillmentMethod = "instant" | "scheduled" | "pickup";

export interface DeliverySlotOption {
  id: string;
  label: LocalizedText;
  windowText: LocalizedText;
  available: boolean;
  remainingCapacityLabel?: LocalizedText;
}

export interface DeliveryZoneConfig {
  id: string;
  label: LocalizedText;
  zoneType: "pincode" | "radius" | "geofence";
  pincodes: string[];
  minOrderPaise: number;
  deliveryFeePaise: number;
  pickupEligible: boolean;
}

export type StoreOperatingState = "open" | "closed" | "busy" | "maintenance";

export interface AdditionalFeeConfig {
  id: string;
  label: LocalizedText;
  feePaise: number;
}

export interface CheckoutMerchantConfig {
  isDemoConfig: boolean;
  storeOperatingState: StoreOperatingState;
  operatingHoursLabel: LocalizedText;
  freeDeliveryThresholdPaise?: number;
  smallCartThresholdPaise?: number;
  smallCartFeePaise?: number;
  additionalFee?: AdditionalFeeConfig;
  deliveryZones: DeliveryZoneConfig[];
  fulfillmentOptions: {
    instant: {
      enabled: boolean;
      estimatedWindow: LocalizedText;
      extraFeePaise: number;
    };
    scheduled: {
      enabled: boolean;
      slots: DeliverySlotOption[];
    };
    pickup: {
      enabled: boolean;
      locationLabel: LocalizedText;
      instructions: LocalizedText;
    };
  };
  contactlessDeliveryConfigured: boolean;
  recommendationsEnabled: boolean;
  paymentConfig: {
    cod: {
      enabled: boolean;
      configured: boolean;
      firstOrderMobileVerificationRequired: boolean;
      maxOrderPaise?: number;
      highValueConfirmationPaise?: number;
    };
    upi_qr: {
      enabled: boolean;
      configured: boolean;
      hasRealMerchantQr: false;
      instructions: LocalizedText;
    };
    razorpay: {
      enabled: boolean;
      configured: boolean;
    };
    khata: {
      enabled: boolean;
      configured: boolean;
      accountEligible: boolean;
      approvalPending: boolean;
      creditLimitPaise: number;
      outstandingPaise: number;
    };
  };
}

export type AddressLabelType = "home" | "work" | "other";

export interface CheckoutAddress {
  id: string;
  recipientName: string;
  mobile: string;
  houseFlat: string;
  buildingSociety?: string;
  streetArea: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  label: AddressLabelType;
  pinConfirmed?: boolean;
}

export type ServiceabilityStatus =
  | "serviceable_demo"
  | "unsupported_pincode"
  | "unverified_address"
  | "missing_location"
  | "minimum_order_not_met"
  | "store_closed"
  | "store_busy"
  | "maintenance_mode";

export interface ServiceabilityOutcome {
  serviceable: boolean;
  status: ServiceabilityStatus;
  zone?: DeliveryZoneConfig;
  deliveryFeePaise: number;
  minOrderPaise: number;
  shortfallPaise: number;
  pickupEligible: boolean;
}

export type PaymentMethodId = "cod" | "upi_qr" | "razorpay" | "khata";

export interface PaymentMethodEligibility {
  id: PaymentMethodId;
  enabled: boolean;
  usable: boolean;
  disabledReasonKey?:
    | "disabled"
    | "unconfigured"
    | "cod_max_exceeded"
    | "khata_ineligible"
    | "khata_approval_pending"
    | "khata_insufficient_credit";
  requiresHighValueConfirmation?: boolean;
  requiresFirstOrderPhoneVerification?: boolean;
  availableCreditPaise?: number;
}

export interface BillSummary {
  itemCount: number;
  availableItemCount: number;
  subtotalPaise: number;
  mrpSavingsPaise: number;
  couponDiscountPaise: number;
  deliveryFeePaise: number;
  smallCartFeePaise: number;
  additionalFeePaise: number;
  estimatedPayablePaise: number;
  freeDeliveryThresholdPaise?: number;
  amountNeededForFreeDeliveryPaise?: number;
  appliedCoupons: AppliedCouponSummary[];
}

export type UpiVerificationState = "idle" | "pending_verification" | "rejected";

export type RazorpaySimulationState =
  | "idle"
  | "initiated"
  | "processing"
  | "pending_verification"
  | "failed"
  | "cancelled";

export interface DemoCheckoutOutcome {
  status: "simulated_success" | "simulated_pending" | "failed";
  referenceId: string;
  idempotencyKey: string;
  paymentMethod: PaymentMethodId;
  estimatedTotalPaise: number;
  reason?: string;
}
