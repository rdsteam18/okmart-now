import type { Product } from "../catalog/types";
import { isProductAvailable } from "../catalog/query";
import type {
  CheckoutAddress,
  CheckoutMerchantConfig,
  CouponDefinition,
} from "../checkout/types";

export const DEMO_COUPONS: CouponDefinition[] = [
  {
    code: "DEMO50",
    title: { en: "Flat ₹50 Off (Demo)", hi: "₹50 की सीधी छूट (डेमो)" },
    description: {
      en: "Sample non-stackable discount on orders ₹300 and above.",
      hi: "₹300 या उससे अधिक के ऑर्डर पर नमूना गैर-स्टैकेबल छूट।",
    },
    discountType: "flat_paise",
    discountValue: 5000,
    minOrderPaise: 30000,
    stackable: false,
    isDemoCoupon: true,
  },
  {
    code: "FRESH10",
    title: { en: "10% Off Produce (Demo)", hi: "ताज़ा सब्ज़ियों पर 10% छूट (डेमो)" },
    description: {
      en: "Stackable 10% sample discount (max ₹80) on Fruits & Vegetables.",
      hi: "फल और सब्ज़ियों पर स्टैकेबल 10% छूट (अधिकतम ₹80)।",
    },
    discountType: "percent",
    discountValue: 10,
    maxDiscountPaise: 8000,
    minOrderPaise: 0,
    categorySlugs: ["fruits-vegetables"],
    stackable: true,
    isDemoCoupon: true,
  },
  {
    code: "PANTRY15",
    title: { en: "₹40 Off Staples (Demo)", hi: "राशन पर ₹40 छूट (डेमो)" },
    description: {
      en: "Stackable ₹40 sample discount on ₹200+ orders with Atta, Rice, Oil or Masala.",
      hi: "₹200+ के राशन और मसाला ऑर्डर पर स्टैकेबल ₹40 छूट।",
    },
    discountType: "flat_paise",
    discountValue: 4000,
    minOrderPaise: 20000,
    categorySlugs: ["atta-rice-dal", "oil-ghee-masala"],
    stackable: true,
    isDemoCoupon: true,
  },
  {
    code: "EXPIRED20",
    title: { en: "Expired Demo Coupon", hi: "समाप्त डेमो कूपन" },
    description: {
      en: "Sample expired coupon fixture for validation testing.",
      hi: "कूपन समाप्ति जांच के लिए नमूना कूपन।",
    },
    discountType: "flat_paise",
    discountValue: 2000,
    minOrderPaise: 0,
    stackable: false,
    expired: true,
    isDemoCoupon: true,
  },
];

export const DEMO_CHECKOUT_CONFIG: CheckoutMerchantConfig = {
  isDemoConfig: true,
  storeOperatingState: "open",
  operatingHoursLabel: {
    en: "Configured demo hours: 7:00 AM – 10:00 PM",
    hi: "कॉन्फ़िगर किया गया डेमो समय: सुबह 7:00 – रात 10:00",
  },
  // Configuration-driven demo threshold (never hardcoded inside UI components)
  freeDeliveryThresholdPaise: 39900,
  smallCartThresholdPaise: 10000,
  smallCartFeePaise: 1500,
  additionalFee: {
    id: "handling-demo",
    label: { en: "Packing & handling (demo)", hi: "पैकिंग शुल्क (डेमो)" },
    feePaise: 500,
  },
  deliveryZones: [
    {
      id: "zone-metro-a",
      label: {
        en: "Sample Pincode Zone A (400001 / 400002 / 110001)",
        hi: "नमूना पिनकोड ज़ोन A (400001 / 400002 / 110001)",
      },
      zoneType: "pincode",
      pincodes: ["400001", "400002", "110001", "560001"],
      minOrderPaise: 9900,
      deliveryFeePaise: 2500,
      pickupEligible: true,
    },
    {
      id: "zone-radius-b",
      label: {
        en: "Sample Radius Zone B (400050 / 411001)",
        hi: "नमूना रेडियस ज़ोन B (400050 / 411001)",
      },
      zoneType: "radius",
      pincodes: ["400050", "411001", "500001"],
      minOrderPaise: 19900,
      deliveryFeePaise: 3500,
      pickupEligible: false,
    },
  ],
  fulfillmentOptions: {
    instant: {
      enabled: true,
      estimatedWindow: {
        en: "Same-day standard window (configurable by merchant)",
        hi: "उसी दिन डिलीवरी विंडो (मर्चेंट द्वारा कॉन्फ़िगर)",
      },
      extraFeePaise: 0,
    },
    scheduled: {
      enabled: true,
      slots: [
        {
          id: "slot-morning",
          label: { en: "Morning Slot", hi: "सुबह का स्लॉट" },
          windowText: { en: "8:00 AM – 11:00 AM", hi: "सुबह 8:00 – 11:00" },
          available: true,
          remainingCapacityLabel: { en: "Available (demo)", hi: "उपलब्ध (डेमो)" },
        },
        {
          id: "slot-evening",
          label: { en: "Evening Slot", hi: "शाम का स्लॉट" },
          windowText: { en: "5:00 PM – 8:00 PM", hi: "शाम 5:00 – 8:00" },
          available: true,
          remainingCapacityLabel: { en: "Available (demo)", hi: "उपलब्ध (डेमो)" },
        },
        {
          id: "slot-full",
          label: { en: "Midday Express", hi: "दोपहर स्लॉट" },
          windowText: { en: "12:00 PM – 2:00 PM", hi: "दोपहर 12:00 – 2:00" },
          available: false,
          remainingCapacityLabel: {
            en: "Slot full (demo)",
            hi: "स्लॉट भरा है (डेमो)",
          },
        },
      ],
    },
    pickup: {
      enabled: true,
      locationLabel: {
        en: "Configured Store Counter (Demo Address Placeholder)",
        hi: "कॉन्फ़िगर स्टोर काउंटर (डेमो प्लेसहोल्डर)",
      },
      instructions: {
        en: "Pickup readiness confirmation is provided once order management connects in B4.",
        hi: "पिकअप पुष्टि चरण B4 में ऑर्डर प्रबंधन जुड़ने पर मिलेगी।",
      },
    },
  },
  contactlessDeliveryConfigured: true,
  recommendationsEnabled: true,
  paymentConfig: {
    cod: {
      enabled: true,
      configured: true,
      firstOrderMobileVerificationRequired: true,
      maxOrderPaise: 500000, // ₹5,000 demo cap
      highValueConfirmationPaise: 200000, // ₹2,000 high-value confirm
    },
    upi_qr: {
      enabled: true,
      configured: true,
      hasRealMerchantQr: false,
      instructions: {
        en: "No live merchant QR is configured in demo mode. Submitting a 12-digit UTR enters verification pending state without marking payment verified.",
        hi: "डेमो मोड में कोई लाइव मर्चेंट QR कॉन्फ़िगर नहीं है। 12-अंकीय UTR दर्ज करने पर स्थिति लंबित जांच में रहती है।",
      },
    },
    razorpay: {
      enabled: true,
      configured: true,
    },
    khata: {
      enabled: true,
      configured: true,
      accountEligible: true,
      approvalPending: false,
      creditLimitPaise: 250000, // ₹2,500 demo limit
      outstandingPaise: 50000, // ₹500 demo balance -> ₹2,000 available
    },
  },
};

export const DEMO_SYNTHETIC_ADDRESS_PRESET: CheckoutAddress = {
  id: "demo-addr-preset",
  recipientName: "Demo Shopper",
  mobile: "9800000000",
  houseFlat: "Flat 101, Demo Wing",
  buildingSociety: "Sample Residency",
  streetArea: "Demo Market Road",
  landmark: "Near Sample Circle",
  city: "Mumbai",
  state: "Maharashtra",
  pincode: "400001",
  label: "home",
  pinConfirmed: false,
};

export function getCartRecommendationProducts(params: {
  allProducts: Product[];
  excludeProductIds: string[];
  preferredCategorySlugs: string[];
  limit?: number;
}): Product[] {
  const exclude = new Set(params.excludeProductIds);
  const preferred = new Set(params.preferredCategorySlugs);
  const candidates = params.allProducts.filter(
    (p) => p.visible !== false && !exclude.has(p.id) && isProductAvailable(p),
  );

  const prioritized = [
    ...candidates.filter((p) => preferred.has(p.categorySlug)),
    ...candidates.filter((p) => !preferred.has(p.categorySlug)),
  ];

  const seen = new Set<string>();
  const unique: Product[] = [];
  for (const item of prioritized) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
    if (unique.length >= (params.limit ?? 4)) break;
  }
  return unique;
}
