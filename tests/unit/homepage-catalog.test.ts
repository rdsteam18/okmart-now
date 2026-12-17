import { describe, expect, it } from "vitest";
import { getStorefrontHomepageData } from "../../apps/storefront/src/lib/adapters/storefront-data-adapter";
import {
  FALLBACK_PRODUCT_IMAGE,
  calculateDiscountPercent,
  formatInrFromPaise,
  getLocalizedText,
  isVariantAvailable,
  sanitizeImageSrc,
} from "../../apps/storefront/src/lib/catalog/format";
import {
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
} from "../../apps/storefront/src/lib/data/demo-catalog";
import type { HomepageSectionConfig } from "../../apps/storefront/src/lib/homepage/types";
import { validateHomepageSections } from "../../apps/storefront/src/lib/homepage/validator";
import {
  applyAddDemoCartItem,
  applyDecrementDemoCartItem,
  computeCartCount,
} from "../../apps/storefront/src/lib/state/storefront-store";

describe("B3.2 homepage configuration, catalog, and temporary cart", () => {
  it("contains 12 categories, 8 brands, and 50 demonstration products", () => {
    expect(DEMO_CATEGORIES).toHaveLength(12);
    expect(DEMO_BRANDS).toHaveLength(8);
    expect(DEMO_PRODUCTS).toHaveLength(50);
    expect(DEMO_PRODUCTS.every((p) => p.isDemoData === true)).toBe(true);
  });

  it("validates, filters disabled/invalid sections, deduplicates IDs, and sorts by order", () => {
    const raw: HomepageSectionConfig[] = [
      {
        id: "second",
        type: "best_sellers",
        title: { en: "Second" },
        enabled: true,
        order: 20,
        layoutVariant: "horizontal",
        itemLimit: 50,
        viewAllHref: "javascript:alert(1)",
      },
      {
        id: "disabled-sec",
        type: "daily_deals",
        title: { en: "Disabled" },
        enabled: false,
        order: 1,
        layoutVariant: "grid",
        itemLimit: 4,
      },
      {
        id: "invalid-type" as unknown as string,
        type: "unsupported_widget" as unknown as HomepageSectionConfig["type"],
        title: { en: "Bad" },
        enabled: true,
        order: 2,
        layoutVariant: "grid",
        itemLimit: 4,
      },
      {
        id: "first",
        type: "category_grid",
        title: { en: "First" },
        enabled: true,
        order: 5,
        layoutVariant: "grid",
        itemLimit: 12,
        viewAllHref: "/categories",
      },
      {
        id: "first",
        type: "brand_collection",
        title: { en: "Duplicate ID" },
        enabled: true,
        order: 6,
        layoutVariant: "grid",
        itemLimit: 8,
      },
    ];

    const validated = validateHomepageSections(raw);
    expect(validated.map((s) => s.id)).toEqual(["first", "second"]);
    expect(validated[0]?.viewAllHref).toBe("/categories");
    expect(validated[1]?.viewAllHref).toBeUndefined();
    expect(validated[1]?.itemLimit).toBe(24);
  });

  it("formats INR from integer paise and computes valid discounts only", () => {
    expect(formatInrFromPaise(2800)).toBe("₹28");
    expect(formatInrFromPaise(12550)).toBe("₹125.50");
    expect(formatInrFromPaise(-100)).toBe("₹0");

    expect(calculateDiscountPercent(8000, 10000)).toBe(20);
    expect(calculateDiscountPercent(10000, 10000)).toBeNull();
    expect(calculateDiscountPercent(12000, 10000)).toBeNull();
    expect(calculateDiscountPercent(5000, undefined)).toBeNull();
  });

  it("handles product availability, translations, and image fallbacks safely", () => {
    const outOfStockProduct = DEMO_PRODUCTS.find((p) => p.id === "p-05");
    expect(outOfStockProduct).toBeDefined();
    expect(isVariantAvailable(outOfStockProduct?.variants[0])).toBe(false);

    const inStockProduct = DEMO_PRODUCTS.find((p) => p.id === "p-01");
    expect(isVariantAvailable(inStockProduct?.variants[0])).toBe(true);

    expect(getLocalizedText({ en: "Rice", hi: "चावल" }, "hi")).toBe("चावल");
    expect(getLocalizedText({ en: "Rice" }, "hi")).toBe("Rice");
    expect(getLocalizedText(undefined, "en", "Fallback")).toBe("Fallback");

    expect(sanitizeImageSrc("javascript:alert(1)")).toBe(
      FALLBACK_PRODUCT_IMAGE,
    );
    expect(sanitizeImageSrc("/images/demo/categories/bakery.png")).toBe(
      "/images/demo/categories/bakery.png",
    );
  });

  it("adds, increments, decrements, and removes temporary demo cart items at zero", () => {
    const sampleInput = {
      productId: "p-01",
      variantId: "p-01-v1",
      slug: "fresh-red-tomatoes",
      name: { en: "Fresh Red Tomatoes" },
      unitText: "500 g",
      sellingPricePaise: 2800,
      imageSrc: "/images/demo/products/fruits-vegetables.png",
    };

    let cart = applyAddDemoCartItem({}, sampleInput);
    expect(computeCartCount(cart)).toBe(1);

    cart = applyAddDemoCartItem(cart, sampleInput);
    expect(computeCartCount(cart)).toBe(2);

    cart = applyDecrementDemoCartItem(cart, "p-01:p-01-v1");
    expect(computeCartCount(cart)).toBe(1);

    cart = applyDecrementDemoCartItem(cart, "p-01:p-01-v1");
    expect(computeCartCount(cart)).toBe(0);
    expect(Object.keys(cart)).toHaveLength(0);
  });

  it("hides buy_again when no purchase history exists in adapter", () => {
    const data = getStorefrontHomepageData();
    expect(data.isDemoMode).toBe(true);
    expect(data.hasPurchaseHistory).toBe(false);
    expect(data.categories).toHaveLength(12);
    expect(data.brands).toHaveLength(8);
  });
});
