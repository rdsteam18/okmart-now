import { isValidIndianPincode } from "../state/storefront-store";
import type {
  CheckoutAddress,
  CheckoutMerchantConfig,
  FulfillmentMethod,
  PaymentMethodEligibility,
  PaymentMethodId,
  ServiceabilityOutcome,
} from "./types";

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const UTR_12_DIGIT_RE = /^\d{12}$/;

export interface AddressValidationErrors {
  recipientName?: boolean;
  mobile?: boolean;
  houseFlat?: boolean;
  streetArea?: boolean;
  city?: boolean;
  state?: boolean;
  pincode?: boolean;
}

export function validateDeliveryAddress(draft: Partial<CheckoutAddress>): {
  valid: boolean;
  errors: AddressValidationErrors;
} {
  const errors: AddressValidationErrors = {};

  if (!draft.recipientName || draft.recipientName.trim().length < 2) {
    errors.recipientName = true;
  }
  const cleanMobile = (draft.mobile ?? "").replace(/\s+/g, "");
  if (!INDIAN_MOBILE_RE.test(cleanMobile)) {
    errors.mobile = true;
  }
  if (!draft.houseFlat || draft.houseFlat.trim().length < 1) {
    errors.houseFlat = true;
  }
  if (!draft.streetArea || draft.streetArea.trim().length < 2) {
    errors.streetArea = true;
  }
  if (!draft.city || draft.city.trim().length < 2) {
    errors.city = true;
  }
  if (!draft.state || draft.state.trim().length < 2) {
    errors.state = true;
  }
  if (!draft.pincode || !isValidIndianPincode(draft.pincode)) {
    errors.pincode = true;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function evaluateServiceability(params: {
  pincode?: string;
  fulfillmentMethod: FulfillmentMethod;
  subtotalPaise: number;
  config: CheckoutMerchantConfig;
  hasVerifiedAddress?: boolean;
}): ServiceabilityOutcome {
  const { config, fulfillmentMethod, subtotalPaise } = params;

  if (!config.isDemoConfig) {
    return {
      serviceable: false,
      status: "unverified_address",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: false,
    };
  }

  if (config.storeOperatingState === "closed") {
    return {
      serviceable: false,
      status: "store_closed",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: false,
    };
  }
  if (config.storeOperatingState === "busy") {
    return {
      serviceable: false,
      status: "store_busy",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: false,
    };
  }
  if (config.storeOperatingState === "maintenance") {
    return {
      serviceable: false,
      status: "maintenance_mode",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: false,
    };
  }

  if (fulfillmentMethod === "pickup") {
    const pickupZone = config.deliveryZones.find((z) => z.pickupEligible);
    const minOrder = pickupZone?.minOrderPaise ?? 0;
    const shortfall = Math.max(0, minOrder - subtotalPaise);
    return {
      serviceable: config.fulfillmentOptions.pickup.enabled && shortfall === 0,
      status: shortfall > 0 ? "minimum_order_not_met" : "serviceable_demo",
      zone: pickupZone,
      deliveryFeePaise: 0,
      minOrderPaise: minOrder,
      shortfallPaise: shortfall,
      pickupEligible: config.fulfillmentOptions.pickup.enabled,
    };
  }

  const cleanPin = params.pincode?.trim() ?? "";
  if (!cleanPin) {
    return {
      serviceable: false,
      status: "missing_location",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: config.fulfillmentOptions.pickup.enabled,
    };
  }

  if (!isValidIndianPincode(cleanPin)) {
    return {
      serviceable: false,
      status: "unsupported_pincode",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: config.fulfillmentOptions.pickup.enabled,
    };
  }

  const zone = config.deliveryZones.find((z) => z.pincodes.includes(cleanPin));
  if (!zone) {
    return {
      serviceable: false,
      status: "unsupported_pincode",
      deliveryFeePaise: 0,
      minOrderPaise: 0,
      shortfallPaise: 0,
      pickupEligible: config.fulfillmentOptions.pickup.enabled,
    };
  }

  const shortfall = Math.max(0, zone.minOrderPaise - subtotalPaise);
  if (shortfall > 0) {
    return {
      serviceable: false,
      status: "minimum_order_not_met",
      zone,
      deliveryFeePaise: zone.deliveryFeePaise,
      minOrderPaise: zone.minOrderPaise,
      shortfallPaise: shortfall,
      pickupEligible: zone.pickupEligible,
    };
  }

  return {
    serviceable: true,
    status: "serviceable_demo",
    zone,
    deliveryFeePaise: zone.deliveryFeePaise,
    minOrderPaise: zone.minOrderPaise,
    shortfallPaise: 0,
    pickupEligible: zone.pickupEligible,
  };
}

export function isValidTwelveDigitUtr(raw: string): boolean {
  return UTR_12_DIGIT_RE.test(raw.trim());
}

export function evaluatePaymentMethods(params: {
  config: CheckoutMerchantConfig;
  estimatedPayablePaise: number;
}): PaymentMethodEligibility[] {
  const { config, estimatedPayablePaise } = params;
  const { paymentConfig } = config;
  const list: PaymentMethodEligibility[] = [];

  // 1. COD
  const codMax = paymentConfig.cod.maxOrderPaise;
  const codHighValue = paymentConfig.cod.highValueConfirmationPaise;
  if (!paymentConfig.cod.enabled) {
    list.push({
      id: "cod",
      enabled: false,
      usable: false,
      disabledReasonKey: "disabled",
    });
  } else if (!paymentConfig.cod.configured || !config.isDemoConfig) {
    list.push({
      id: "cod",
      enabled: true,
      usable: false,
      disabledReasonKey: "unconfigured",
    });
  } else if (typeof codMax === "number" && estimatedPayablePaise > codMax) {
    list.push({
      id: "cod",
      enabled: true,
      usable: false,
      disabledReasonKey: "cod_max_exceeded",
    });
  } else {
    list.push({
      id: "cod",
      enabled: true,
      usable: true,
      requiresFirstOrderPhoneVerification:
        paymentConfig.cod.firstOrderMobileVerificationRequired,
      requiresHighValueConfirmation:
        typeof codHighValue === "number" &&
        estimatedPayablePaise >= codHighValue,
    });
  }

  // 2. Manual UPI QR
  if (!paymentConfig.upi_qr.enabled) {
    list.push({
      id: "upi_qr",
      enabled: false,
      usable: false,
      disabledReasonKey: "disabled",
    });
  } else if (!paymentConfig.upi_qr.configured || !config.isDemoConfig) {
    list.push({
      id: "upi_qr",
      enabled: true,
      usable: false,
      disabledReasonKey: "unconfigured",
    });
  } else {
    list.push({ id: "upi_qr", enabled: true, usable: true });
  }

  // 3. Razorpay
  if (!paymentConfig.razorpay.enabled) {
    list.push({
      id: "razorpay",
      enabled: false,
      usable: false,
      disabledReasonKey: "disabled",
    });
  } else if (!paymentConfig.razorpay.configured || !config.isDemoConfig) {
    list.push({
      id: "razorpay",
      enabled: true,
      usable: false,
      disabledReasonKey: "unconfigured",
    });
  } else {
    list.push({ id: "razorpay", enabled: true, usable: true });
  }

  // 4. Approved Khata
  const availableCreditPaise = Math.max(
    0,
    paymentConfig.khata.creditLimitPaise - paymentConfig.khata.outstandingPaise,
  );
  if (!paymentConfig.khata.enabled) {
    list.push({
      id: "khata",
      enabled: false,
      usable: false,
      disabledReasonKey: "disabled",
    });
  } else if (!paymentConfig.khata.configured || !config.isDemoConfig) {
    list.push({
      id: "khata",
      enabled: true,
      usable: false,
      disabledReasonKey: "unconfigured",
    });
  } else if (!paymentConfig.khata.accountEligible) {
    list.push({
      id: "khata",
      enabled: true,
      usable: false,
      disabledReasonKey: "khata_ineligible",
      availableCreditPaise,
    });
  } else if (paymentConfig.khata.approvalPending) {
    list.push({
      id: "khata",
      enabled: true,
      usable: false,
      disabledReasonKey: "khata_approval_pending",
      availableCreditPaise,
    });
  } else if (availableCreditPaise < estimatedPayablePaise) {
    list.push({
      id: "khata",
      enabled: true,
      usable: false,
      disabledReasonKey: "khata_insufficient_credit",
      availableCreditPaise,
    });
  } else {
    list.push({
      id: "khata",
      enabled: true,
      usable: true,
      availableCreditPaise,
    });
  }

  return list;
}

export type CheckoutStepId = "address" | "delivery" | "payment";

export function validateCheckoutStepPrerequisites(params: {
  isDemoMode: boolean;
  hasOrderableItems: boolean;
  hasUnresolvedAck: boolean;
  isDemoAuthenticated: boolean;
  address: CheckoutAddress | null;
  fulfillmentMethod: FulfillmentMethod;
  serviceability: ServiceabilityOutcome;
  selectedSlotId?: string;
  config: CheckoutMerchantConfig;
  selectedPaymentMethod?: PaymentMethodId;
  paymentEligibilities: PaymentMethodEligibility[];
}): {
  canEnterAddress: boolean;
  canEnterDelivery: boolean;
  canEnterPayment: boolean;
  canSubmitOrder: boolean;
} {
  const canEnterAddress =
    params.isDemoMode &&
    params.hasOrderableItems &&
    params.hasUnresolvedAck &&
    params.isDemoAuthenticated;

  const addressValid = params.address
    ? validateDeliveryAddress(params.address).valid
    : false;

  const canEnterDelivery =
    canEnterAddress &&
    (params.fulfillmentMethod === "pickup" ||
      (addressValid && params.serviceability.serviceable));

  const slotSatisfied =
    params.fulfillmentMethod !== "scheduled" ||
    Boolean(
      params.selectedSlotId &&
      params.config.fulfillmentOptions.scheduled.slots.some(
        (s) => s.id === params.selectedSlotId && s.available,
      ),
    );

  const methodEnabled =
    (params.fulfillmentMethod === "instant" &&
      params.config.fulfillmentOptions.instant.enabled) ||
    (params.fulfillmentMethod === "scheduled" &&
      params.config.fulfillmentOptions.scheduled.enabled) ||
    (params.fulfillmentMethod === "pickup" &&
      params.config.fulfillmentOptions.pickup.enabled);

  const canEnterPayment =
    canEnterDelivery &&
    methodEnabled &&
    slotSatisfied &&
    params.serviceability.serviceable;

  const chosenPaymentEligible = params.selectedPaymentMethod
    ? params.paymentEligibilities.some(
        (m) => m.id === params.selectedPaymentMethod && m.usable,
      )
    : false;

  const canSubmitOrder = canEnterPayment && chosenPaymentEligible;

  return {
    canEnterAddress,
    canEnterDelivery,
    canEnterPayment,
    canSubmitOrder,
  };
}
