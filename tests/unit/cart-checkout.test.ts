import { afterEach, describe, expect, it, vi } from "vitest";
import { getCheckoutAdapterData } from "../../apps/storefront/src/lib/adapters/checkout-adapter";
import { validateCouponApplication } from "../../apps/storefront/src/lib/checkout/coupons";
import {
  calculateBillSummary,
  resolveCartLines,
} from "../../apps/storefront/src/lib/checkout/pricing";
import {
  evaluatePaymentMethods,
  evaluateServiceability,
  isValidTwelveDigitUtr,
  validateCheckoutStepPrerequisites,
  validateDeliveryAddress,
} from "../../apps/storefront/src/lib/checkout/serviceability";
import { DEMO_PRODUCTS } from "../../apps/storefront/src/lib/data/demo-catalog";
import {
  DEMO_CHECKOUT_CONFIG,
  DEMO_COUPONS,
  DEMO_SYNTHETIC_ADDRESS_PRESET,
} from "../../apps/storefront/src/lib/data/demo-checkout";
import {
  applyAddDemoCartItem,
  buildCartItemKey,
} from "../../apps/storefront/src/lib/state/storefront-store";

describe("B3.5 cart pricing, coupons, serviceability, payments, and gating", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves variant-specific cart lines, out-of-stock exclusions, price updates, and integer-paise bills", () => {
    const rice = DEMO_PRODUCTS.find((p) => p.id === "p-12")!;
    const tomatoes = DEMO_PRODUCTS.find((p) => p.id === "p-01")!;
    const coriander = DEMO_PRODUCTS.find((p) => p.id === "p-05")!; // out of stock
    const productsById = Object.fromEntries(
      DEMO_PRODUCTS.map((p) => [p.id, p]),
    );

    let cart = applyAddDemoCartItem(
      {},
      {
        productId: rice.id,
        variantId: "p-12-v1",
        slug: rice.slug,
        name: rice.name,
        unitText: "1 kg",
        sellingPricePaise: 13900,
        imageSrc: rice.image.src,
      },
    );
    cart = applyAddDemoCartItem(cart, {
      productId: rice.id,
      variantId: "p-12-v2",
      slug: rice.slug,
      name: rice.name,
      unitText: "5 kg",
      sellingPricePaise: 66500,
      imageSrc: rice.image.src,
    });
    cart = applyAddDemoCartItem(cart, {
      productId: tomatoes.id,
      variantId: "p-01-v1",
      slug: tomatoes.slug,
      name: tomatoes.name,
      unitText: "750 g",
      sellingPricePaise: 4200,
      imageSrc: tomatoes.image.src,
      requestedGrams: 750,
      estimatedTotalPaise: 4200,
    });
    cart = applyAddDemoCartItem(cart, {
      productId: coriander.id,
      variantId: "p-05-v1",
      slug: coriander.slug,
      name: coriander.name,
      unitText: "100 g",
      sellingPricePaise: 1500,
      imageSrc: coriander.image.src,
    });

    const lines = resolveCartLines({
      cartItems: cart,
      productsById,
      isDemoMode: true,
      substitutions: {},
    });

    expect(lines).toHaveLength(4);
    expect(
      lines.find((l) => l.key === buildCartItemKey("p-05", "p-05-v1"))?.status,
    ).toBe("out_of_stock");
    expect(
      lines.find((l) => l.key === buildCartItemKey("p-01", "p-01-v1"))
        ?.lineSubtotalPaise,
    ).toBe(4200);

    // Total available subtotal = 13900 + 66500 + 4200 = 84600 (> 39900 free delivery threshold)
    const bill = calculateBillSummary({
      lines,
      couponCatalog: DEMO_COUPONS,
      appliedCouponCodes: ["FRESH10"],
      config: DEMO_CHECKOUT_CONFIG,
      fulfillmentMethod: "instant",
      zoneDeliveryFeePaise: 2500,
    });

    expect(bill.subtotalPaise).toBe(84600);
    expect(bill.couponDiscountPaise).toBe(420); // 10% of ₹42 tomatoes
    expect(bill.deliveryFeePaise).toBe(0); // free delivery threshold met
    expect(bill.additionalFeePaise).toBe(500);
    expect(bill.estimatedPayablePaise).toBe(84600 - 420 + 500);
    expect(bill.mrpSavingsPaise).toBeGreaterThan(0);
  });

  it("enforces coupon eligibility, expiration, minimum order, and stacking rules", () => {
    const productsById = Object.fromEntries(
      DEMO_PRODUCTS.map((p) => [p.id, p]),
    );
    const tomatoes = DEMO_PRODUCTS.find((p) => p.id === "p-01")!;
    const rice = DEMO_PRODUCTS.find((p) => p.id === "p-12")!;

    let cart = applyAddDemoCartItem(
      {},
      {
        productId: tomatoes.id,
        variantId: "p-01-v1",
        slug: tomatoes.slug,
        name: tomatoes.name,
        unitText: "500 g",
        sellingPricePaise: 2800,
        imageSrc: tomatoes.image.src,
      },
    );
    const smallLines = resolveCartLines({
      cartItems: cart,
      productsById,
      isDemoMode: true,
      substitutions: {},
    });

    expect(
      validateCouponApplication({
        rawCode: "EXPIRED20",
        existingCodes: [],
        couponCatalog: DEMO_COUPONS,
        lines: smallLines,
        isDemoMode: true,
      }).reason,
    ).toBe("expired");

    expect(
      validateCouponApplication({
        rawCode: "DEMO50",
        existingCodes: [],
        couponCatalog: DEMO_COUPONS,
        lines: smallLines,
        isDemoMode: true,
      }).reason,
    ).toBe("minimum_order_not_met");

    // Add 5 kg rice so stackable + non-stackable conflicts can be verified
    cart = applyAddDemoCartItem(cart, {
      productId: rice.id,
      variantId: "p-12-v2",
      slug: rice.slug,
      name: rice.name,
      unitText: "5 kg",
      sellingPricePaise: 66500,
      imageSrc: rice.image.src,
    });
    const largerLines = resolveCartLines({
      cartItems: cart,
      productsById,
      isDemoMode: true,
      substitutions: {},
    });

    const stackable1 = validateCouponApplication({
      rawCode: "fresh10",
      existingCodes: [],
      couponCatalog: DEMO_COUPONS,
      lines: largerLines,
      isDemoMode: true,
    });
    expect(stackable1.valid).toBe(true);

    const stackable2 = validateCouponApplication({
      rawCode: "PANTRY15",
      existingCodes: ["FRESH10"],
      couponCatalog: DEMO_COUPONS,
      lines: largerLines,
      isDemoMode: true,
    });
    expect(stackable2.valid).toBe(true);

    const conflict = validateCouponApplication({
      rawCode: "DEMO50",
      existingCodes: ["FRESH10"],
      couponCatalog: DEMO_COUPONS,
      lines: largerLines,
      isDemoMode: true,
    });
    expect(conflict.valid).toBe(false);
    expect(conflict.reason).toBe("non_stackable_conflict");
  });

  it("validates addresses, serviceability states, checkout step prerequisites, payments, and UTR format", () => {
    expect(validateDeliveryAddress(DEMO_SYNTHETIC_ADDRESS_PRESET).valid).toBe(
      true,
    );
    expect(
      validateDeliveryAddress({
        ...DEMO_SYNTHETIC_ADDRESS_PRESET,
        pincode: "000111",
      }).errors.pincode,
    ).toBe(true);

    const okZone = evaluateServiceability({
      pincode: "400001",
      fulfillmentMethod: "instant",
      subtotalPaise: 25000,
      config: DEMO_CHECKOUT_CONFIG,
    });
    expect(okZone.serviceable).toBe(true);

    const badPin = evaluateServiceability({
      pincode: "999999",
      fulfillmentMethod: "instant",
      subtotalPaise: 25000,
      config: DEMO_CHECKOUT_CONFIG,
    });
    expect(badPin.serviceable).toBe(false);
    expect(badPin.status).toBe("unsupported_pincode");

    const minNotMet = evaluateServiceability({
      pincode: "400050",
      fulfillmentMethod: "instant",
      subtotalPaise: 10000,
      config: DEMO_CHECKOUT_CONFIG,
    });
    expect(minNotMet.serviceable).toBe(false);
    expect(minNotMet.status).toBe("minimum_order_not_met");

    const closed = evaluateServiceability({
      pincode: "400001",
      fulfillmentMethod: "instant",
      subtotalPaise: 25000,
      config: { ...DEMO_CHECKOUT_CONFIG, storeOperatingState: "closed" },
    });
    expect(closed.status).toBe("store_closed");

    // Payment eligibility checks (Khata insufficient credit & COD cap)
    const highPayable = evaluatePaymentMethods({
      config: DEMO_CHECKOUT_CONFIG,
      estimatedPayablePaise: 600000, // ₹6,000 exceeds COD cap (₹5,000) & Khata available (₹2,000)
    });
    expect(highPayable.find((m) => m.id === "cod")?.disabledReasonKey).toBe(
      "cod_max_exceeded",
    );
    expect(highPayable.find((m) => m.id === "khata")?.disabledReasonKey).toBe(
      "khata_insufficient_credit",
    );

    // Step prerequisite checks
    const prereqs = validateCheckoutStepPrerequisites({
      isDemoMode: true,
      hasOrderableItems: true,
      hasUnresolvedAck: true,
      isDemoAuthenticated: false,
      address: DEMO_SYNTHETIC_ADDRESS_PRESET,
      fulfillmentMethod: "scheduled",
      serviceability: okZone,
      selectedSlotId: "slot-full",
      config: DEMO_CHECKOUT_CONFIG,
      selectedPaymentMethod: "cod",
      paymentEligibilities: highPayable,
    });
    expect(prereqs.canEnterAddress).toBe(false); // unauthenticated
    expect(prereqs.canEnterPayment).toBe(false); // full slot + unauth

    // 12-digit UTR format check
    expect(isValidTwelveDigitUtr("412345678901")).toBe(true);
    expect(isValidTwelveDigitUtr("41234")).toBe(false);
    expect(isValidTwelveDigitUtr("41234567890A")).toBe(false);
  });

  it("blocks demo checkout configuration and coupons when production demo mode is disabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("OKMART_ALLOW_DEMO_CATALOG", "false");

    const data = getCheckoutAdapterData();
    expect(data.isDemoMode).toBe(false);
    expect(data.coupons).toHaveLength(0);
    expect(data.config.deliveryZones).toHaveLength(0);
    expect(
      evaluatePaymentMethods({
        config: data.config,
        estimatedPayablePaise: 10000,
      }).every((m) => !m.usable),
    ).toBe(true);
  });
});
