import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getBrandListingData,
  getCatalogSnapshot,
  getCatalogSuggestionsData,
  getCategoryListingData,
  getOffersListingData,
  getSearchListingData,
  isDemoCatalogAllowed,
} from "../../apps/storefront/src/lib/adapters/storefront-data-adapter";
import {
  DEFAULT_CATALOG_PAGE_SIZE,
  buildCatalogSearchQueryString,
  parseCatalogSearchParams,
  queryCatalogProducts,
} from "../../apps/storefront/src/lib/catalog/query";
import {
  normalizeSearchText,
  scoreProductMatch,
} from "../../apps/storefront/src/lib/catalog/search";
import {
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
} from "../../apps/storefront/src/lib/data/demo-catalog";
import { applyAddRecentSearch } from "../../apps/storefront/src/lib/state/storefront-store";

describe("B3.3 catalog filtering, search, sorting, pagination, and gating", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("filters by category, subcategory, brand, price range, availability, and discount", () => {
    const subResult = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: {
        categorySlug: "fruits-vegetables",
        subcategorySlug: "fresh-vegetables",
      },
      locale: "en",
    });
    expect(subResult.totalCount).toBe(3);
    expect(
      subResult.items.every((p) => p.subcategorySlug === "fresh-vegetables"),
    ).toBe(true);

    const brandPriceResult = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: {
        brandSlug: "pure-dairy",
        minPricePaise: 3000,
        maxPricePaise: 10000,
        inStockOnly: true,
        discountedOnly: true,
      },
      locale: "en",
    });
    expect(brandPriceResult.totalCount).toBeGreaterThan(0);
    for (const item of brandPriceResult.items) {
      const variant = item.variants[0];
      expect(item.brandSlug).toBe("pure-dairy");
      expect(variant?.availability.inStock).toBe(true);
      expect(variant?.pricing.sellingPricePaise).toBeGreaterThanOrEqual(3000);
      expect(variant?.pricing.sellingPricePaise).toBeLessThanOrEqual(10000);
      expect(variant?.pricing.mrpPaise).toBeGreaterThan(
        variant?.pricing.sellingPricePaise ?? 0,
      );
    }

    // Contradictory price range returns 0 results safely with validation flag
    const invalidRange = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { minPricePaise: 50000, maxPricePaise: 10000 },
      locale: "en",
    });
    expect(invalidRange.appliedQuery.hasInvalidPriceRange).toBe(true);
    expect(invalidRange.totalCount).toBe(0);
    expect(invalidRange.items).toHaveLength(0);
  });

  it("normalizes unicode/whitespace and matches Hindi and Hinglish grocery aliases", () => {
    expect(normalizeSearchText("   ताज़ा   प्याज़  ")).toBe("ताजा प्याज");

    const aliasQueries: Array<{ q: string; expectedId: string }> = [
      { q: "dudh", expectedId: "p-06" },
      { q: "doodh", expectedId: "p-06" },
      { q: "दूध", expectedId: "p-06" },
      { q: "aloo", expectedId: "p-03" },
      { q: "alu", expectedId: "p-03" },
      { q: "आलू", expectedId: "p-03" },
      { q: "tamatar", expectedId: "p-01" },
      { q: "टमाटर", expectedId: "p-01" },
      { q: "chawal", expectedId: "p-12" },
      { q: "चावल", expectedId: "p-12" },
      { q: "atta", expectedId: "p-11" },
      { q: "aata", expectedId: "p-11" },
      { q: "आटा", expectedId: "p-11" },
      { q: "chini", expectedId: "p-15" },
      { q: "cheeni", expectedId: "p-15" },
      { q: "चीनी", expectedId: "p-15" },
      { q: "pyaz", expectedId: "p-02" },
      { q: "pyaaz", expectedId: "p-02" },
      { q: "प्याज", expectedId: "p-02" },
    ];

    for (const { q, expectedId } of aliasQueries) {
      const res = queryCatalogProducts({
        products: DEMO_PRODUCTS,
        categories: DEMO_CATEGORIES,
        brands: DEMO_BRANDS,
        query: { q, sort: "relevance" },
        locale: "en",
      });
      expect(
        res.items.some((p) => p.id === expectedId),
        `Expected query "${q}" to match product ${expectedId}`,
      ).toBe(true);
    }
  });

  it("matches SKU/barcode, handles bounded typo tolerance, and preserves relevance priority", () => {
    const skuRes = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { q: "OKM-006" },
      locale: "en",
    });
    expect(skuRes.items[0]?.id).toBe("p-06");

    const barcodeRes = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { q: "8909990000010" },
      locale: "en",
    });
    expect(barcodeRes.items[0]?.id).toBe("p-01");

    // Typo tolerance works for >= 4 char words
    const fuzzyRes = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { q: "tomatos" },
      locale: "en",
    });
    expect(fuzzyRes.items.some((p) => p.id === "p-01")).toBe(true);

    // No aggressive fuzzy match on <= 3 char nonsense query
    const shortBadRes = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { q: "xzq" },
      locale: "en",
    });
    expect(shortBadRes.totalCount).toBe(0);

    // Relevance hierarchy: exact SKU > exact name > prefix > token > alias
    const pTomato = DEMO_PRODUCTS.find((p) => p.id === "p-01")!;
    const skuScore = scoreProductMatch(pTomato, "OKM-001");
    const exactScore = scoreProductMatch(pTomato, "Fresh Red Tomatoes");
    const prefixScore = scoreProductMatch(pTomato, "Fresh Red");
    const aliasScore = scoreProductMatch(pTomato, "tamatar");
    expect(skuScore).toBeGreaterThan(exactScore);
    expect(exactScore).toBeGreaterThan(prefixScore);
    expect(prefixScore).toBeGreaterThan(aliasScore);
  });

  it("sorts deterministically and keeps out-of-stock products last by default", () => {
    const sortedAsc = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { sort: "price_asc", pageSize: 48 },
      locale: "en",
    });
    // First out-of-stock item should only appear after all in-stock items
    const firstOosIndex = sortedAsc.items.findIndex(
      (p) => !p.variants[0]?.availability.inStock,
    );
    expect(firstOosIndex).toBe(47);

    // Strictly ascending in-stock prices
    const inStockPrices = sortedAsc.items
      .slice(0, 47)
      .map((p) => p.variants[0]?.pricing.sellingPricePaise ?? 0);
    for (let i = 1; i < inStockPrices.length; i++) {
      expect(inStockPrices[i]!).toBeGreaterThanOrEqual(inStockPrices[i - 1]!);
    }

    const sortedDesc = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { sort: "price_desc", pageSize: 48 },
      locale: "en",
    });
    expect(
      sortedDesc.items[0]?.variants[0]?.pricing.sellingPricePaise,
    ).toBeGreaterThan(
      sortedDesc.items[10]?.variants[0]?.pricing.sellingPricePaise ?? 0,
    );
  });

  it("paginates with default 24 items, cumulative load-more without duplicates, and clamps invalid params", () => {
    const page1 = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { page: 1 },
      locale: "en",
    });
    expect(page1.pageSize).toBe(DEFAULT_CATALOG_PAGE_SIZE);
    expect(page1.items).toHaveLength(24);
    expect(page1.totalCount).toBe(50);
    expect(page1.totalPages).toBe(3);
    expect(page1.hasMore).toBe(true);

    const loadMorePage2 = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { page: 2, cumulative: true },
      locale: "en",
    });
    expect(loadMorePage2.items).toHaveLength(48);
    expect(new Set(loadMorePage2.items.map((p) => p.id)).size).toBe(48);

    // Invalid URL params sanitized cleanly
    const parsed = parseCatalogSearchParams({
      category: "invalid slug!<script>",
      minPrice: "-50",
      maxPrice: "abc",
      page: "-3",
      sort: "unknown_sort",
    });
    expect(parsed.categorySlug).toBeUndefined();
    expect(parsed.minPricePaise).toBeUndefined();
    expect(parsed.maxPricePaise).toBeUndefined();
    expect(parsed.page).toBe(1);
    expect(parsed.sort).toBeUndefined();

    // Excessive page clamps to totalPages
    const highPage = queryCatalogProducts({
      products: DEMO_PRODUCTS,
      categories: DEMO_CATEGORIES,
      brands: DEMO_BRANDS,
      query: { page: 999 },
      locale: "en",
    });
    expect(highPage.page).toBe(3);
    expect(highPage.appliedQuery.wasPageClamped).toBe(true);
    expect(highPage.items).toHaveLength(2);

    const qs = buildCatalogSearchQueryString({
      q: "milk",
      inStockOnly: true,
      page: 2,
      cumulative: true,
    });
    expect(qs).toBe("q=milk&inStock=1&page=2&more=1");
  });

  it("returns notFound for unknown category/brand slugs and enforces production demo gating across adapters", () => {
    const unknownCat = getCategoryListingData("non-existent-aisle", {}, "en");
    expect(unknownCat.notFound).toBe(true);

    const unknownBrand = getBrandListingData("unknown-brand", {}, "en");
    expect(unknownBrand.notFound).toBe(true);

    const recent = applyAddRecentSearch(["Milk", "Rice"], "  milk ");
    expect(recent).toEqual(["milk", "Rice"]);

    // Production without OKMART_ALLOW_DEMO_CATALOG blocks all demo catalog exposure
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("OKMART_ALLOW_DEMO_CATALOG", "false");

    expect(isDemoCatalogAllowed()).toBe(false);
    expect(getCatalogSnapshot().products).toHaveLength(0);
    expect(getOffersListingData({}, "en").result.items).toHaveLength(0);
    expect(getSearchListingData({ q: "milk" }, "en").result.items).toHaveLength(
      0,
    );
    expect(getCatalogSuggestionsData("milk", "en").products).toHaveLength(0);
  });
});
