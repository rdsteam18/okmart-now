import { afterEach, describe, expect, it, vi } from "vitest";
import { getProductDetailData } from "../../apps/storefront/src/lib/adapters/storefront-data-adapter";
import {
  buildProductGalleryImages,
  calculateDiscountPercent,
  calculateSavingsPaise,
  calculateUnitPriceDisplay,
  calculateWeightedEstimatedPricePaise,
  formatWeightLabel,
  isVariantAvailable,
  resolveRequestedVariant,
  validateWeightedGrams,
} from "../../apps/storefront/src/lib/catalog/format";
import { getRelatedProducts } from "../../apps/storefront/src/lib/catalog/related";
import { DEMO_PRODUCTS } from "../../apps/storefront/src/lib/data/demo-catalog";
import {
  applyAddDemoCartItem,
  applyRecordRecentlyViewed,
  buildCartItemKey,
  computeCartCount,
} from "../../apps/storefront/src/lib/state/storefront-store";

describe("B3.4 product details, variants, weighted products, Quick View, and history", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves valid variants, flags invalid variant IDs, and verifies variant availability", () => {
    const atta = DEMO_PRODUCTS.find((p) => p.id === "p-11")!;
    expect(atta.variants.length).toBeGreaterThanOrEqual(2);

    // Valid default variant
    const defRes = resolveRequestedVariant(atta, "p-11-v1");
    expect(defRes.wasInvalidVariantId).toBe(false);
    expect(defRes.variant?.id).toBe("p-11-v1");
    expect(isVariantAvailable(defRes.variant)).toBe(true);

    // Out-of-stock 10 kg variant
    const oosRes = resolveRequestedVariant(atta, "p-11-v2");
    expect(oosRes.wasInvalidVariantId).toBe(false);
    expect(oosRes.variant?.id).toBe("p-11-v2");
    expect(isVariantAvailable(oosRes.variant)).toBe(false);

    // Invalid variant ID falls back safely to default and flags notice
    const invalidRes = resolveRequestedVariant(atta, "nonexistent-v99");
    expect(invalidRes.wasInvalidVariantId).toBe(true);
    expect(invalidRes.variant?.id).toBe(atta.defaultVariantId);

    // Variant-specific pricing and gallery image differences
    const rice = DEMO_PRODUCTS.find((p) => p.id === "p-12")!;
    const v1 = resolveRequestedVariant(rice, "p-12-v1").variant!;
    const v3 = resolveRequestedVariant(rice, "p-12-v3").variant!;
    expect(v1.pricing.sellingPricePaise).not.toBe(v3.pricing.sellingPricePaise);
    const galleryV3 = buildProductGalleryImages(rice, v3);
    expect(galleryV3[0]?.src).toBe("/images/demo/categories/atta-rice-dal.png");
  });

  it("computes savings, unit prices, and invalid price guards cleanly", () => {
    expect(calculateSavingsPaise(13900, 16000)).toBe(2100);
    expect(calculateSavingsPaise(16000, 16000)).toBeNull();
    expect(calculateSavingsPaise(18000, 16000)).toBeNull();
    expect(calculateDiscountPercent(-500, 1000)).toBeNull();

    expect(calculateUnitPriceDisplay(2800, "500 g")).toBe("₹56 / kg");
    expect(calculateUnitPriceDisplay(2000, "90 g")).toBe("₹22.22 / 100 g");
    expect(calculateUnitPriceDisplay(2800, "500 ml")).toBe("₹56 / L");
    expect(calculateUnitPriceDisplay(21500, "6 x 100 g")).toBe("₹358.33 / kg");
    expect(calculateUnitPriceDisplay(3800, "6 pcs")).toBeNull();
  });

  it("maintains separate cart lines per productId + variantId and calculates weighted totals deterministically", () => {
    const rice = DEMO_PRODUCTS.find((p) => p.id === "p-12")!;
    const v1 = rice.variants[0]!;
    const v2 = rice.variants[1]!;

    let cart = applyAddDemoCartItem(
      {},
      {
        productId: rice.id,
        variantId: v1.id,
        slug: rice.slug,
        name: rice.name,
        unitText: v1.unitText,
        sellingPricePaise: v1.pricing.sellingPricePaise,
        imageSrc: rice.image.src,
      },
    );
    cart = applyAddDemoCartItem(cart, {
      productId: rice.id,
      variantId: v2.id,
      slug: rice.slug,
      name: rice.name,
      unitText: v2.unitText,
      sellingPricePaise: v2.pricing.sellingPricePaise,
      imageSrc: rice.image.src,
    });

    expect(Object.keys(cart)).toEqual([
      buildCartItemKey("p-12", "p-12-v1"),
      buildCartItemKey("p-12", "p-12-v2"),
    ]);
    expect(computeCartCount(cart)).toBe(2);

    // Weighted produce calculation (Tomatoes: ₹28 / 500g)
    const tomatoes = DEMO_PRODUCTS.find((p) => p.id === "p-01")!;
    const weightCfg = tomatoes.weightConfig!;
    expect(tomatoes.saleType).toBe("weighted");
    expect(validateWeightedGrams(750, weightCfg)).toBe(750);
    expect(validateWeightedGrams(100, weightCfg)).toBeNull();
    expect(validateWeightedGrams(333, weightCfg)).toBeNull();
    expect(validateWeightedGrams(9000, weightCfg)).toBeNull();

    expect(
      calculateWeightedEstimatedPricePaise(
        tomatoes.variants[0]!.pricing.sellingPricePaise,
        weightCfg.unitGrams,
        750,
      ),
    ).toBe(4200);
    expect(formatWeightLabel(1500)).toBe("1.5 kg");
    expect(formatWeightLabel(750)).toBe("750 g");
  });

  it("selects deterministic deduplicated related products and bounded recently viewed history", () => {
    const tomatoes = DEMO_PRODUCTS.find((p) => p.id === "p-01")!;
    const related = getRelatedProducts(tomatoes, DEMO_PRODUCTS, 6);
    expect(related.length).toBeGreaterThan(0);
    expect(related.length).toBeLessThanOrEqual(6);
    expect(related.some((p) => p.id === tomatoes.id)).toBe(false);
    expect(new Set(related.map((p) => p.id)).size).toBe(related.length);

    let history = applyRecordRecentlyViewed([], "p-01");
    history = applyRecordRecentlyViewed(history, "p-06");
    history = applyRecordRecentlyViewed(history, "p-01");
    expect(history).toEqual(["p-01", "p-06"]);

    for (let i = 10; i <= 25; i++) {
      history = applyRecordRecentlyViewed(history, `p-${i}`);
    }
    expect(history).toHaveLength(12);
    expect(history[0]).toBe("p-25");
  });

  it("returns notFound for unknown product slugs and enforces production demo catalog gating", () => {
    const missing = getProductDetailData("nonexistent-product-b34");
    expect(missing.notFound).toBe(true);

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("OKMART_ALLOW_DEMO_CATALOG", "false");

    const gated = getProductDetailData("aged-basmati-rice");
    expect(gated.isDemoMode).toBe(false);
    expect(gated.product).toBeUndefined();
    expect(gated.relatedProducts).toHaveLength(0);
  });
});
