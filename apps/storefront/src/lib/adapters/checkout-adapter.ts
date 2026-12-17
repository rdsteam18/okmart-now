import type { Product } from "../catalog/types";
import type {
  CheckoutMerchantConfig,
  CouponDefinition,
} from "../checkout/types";
import { DEMO_CHECKOUT_CONFIG, DEMO_COUPONS } from "../data/demo-checkout";
import { getCatalogSnapshot } from "./storefront-data-adapter";

export interface CheckoutAdapterData {
  isDemoMode: boolean;
  config: CheckoutMerchantConfig;
  coupons: CouponDefinition[];
  allProducts: Product[];
  productsById: Record<string, Product>;
}

const UNCONFIGURED_CHECKOUT_CONFIG: CheckoutMerchantConfig = {
  isDemoConfig: false,
  storeOperatingState: "closed",
  operatingHoursLabel: {
    en: "Store operating hours unavailable until configured",
    hi: "कॉन्फ़िगर होने तक स्टोर समय अनुपलब्ध",
  },
  deliveryZones: [],
  fulfillmentOptions: {
    instant: {
      enabled: false,
      estimatedWindow: { en: "Unavailable", hi: "अनुपलब्ध" },
      extraFeePaise: 0,
    },
    scheduled: { enabled: false, slots: [] },
    pickup: {
      enabled: false,
      locationLabel: { en: "Unavailable", hi: "अनुपलब्ध" },
      instructions: { en: "Unavailable", hi: "अनुपलब्ध" },
    },
  },
  contactlessDeliveryConfigured: false,
  recommendationsEnabled: false,
  paymentConfig: {
    cod: {
      enabled: false,
      configured: false,
      firstOrderMobileVerificationRequired: true,
    },
    upi_qr: {
      enabled: false,
      configured: false,
      hasRealMerchantQr: false,
      instructions: { en: "Not configured", hi: "कॉन्फ़िगर नहीं है" },
    },
    razorpay: { enabled: false, configured: false },
    khata: {
      enabled: false,
      configured: false,
      accountEligible: false,
      approvalPending: false,
      creditLimitPaise: 0,
      outstandingPaise: 0,
    },
  },
};

export function getCheckoutAdapterData(): CheckoutAdapterData {
  const snapshot = getCatalogSnapshot();
  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      config: UNCONFIGURED_CHECKOUT_CONFIG,
      coupons: [],
      allProducts: [],
      productsById: {},
    };
  }

  const productsById: Record<string, Product> = {};
  for (const product of snapshot.products) {
    if (product.visible !== false) {
      productsById[product.id] = product;
    }
  }

  return {
    isDemoMode: true,
    config: DEMO_CHECKOUT_CONFIG,
    coupons: DEMO_COUPONS,
    allProducts: snapshot.products.filter((p) => p.visible !== false),
    productsById,
  };
}
