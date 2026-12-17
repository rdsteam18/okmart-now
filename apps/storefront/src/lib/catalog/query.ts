import {
  calculateDiscountPercent,
  getActiveVariant,
  getLocalizedText,
  isVariantAvailable,
} from "./format";
import {
  MAX_SEARCH_QUERY_LENGTH,
  normalizeSearchText,
  scoreBrandMatch,
  scoreCategoryMatch,
  scoreProductMatch,
} from "./search";
import type {
  Brand,
  CatalogLocale,
  CatalogQueryInput,
  CatalogQueryResult,
  CatalogSortOption,
  Category,
  Product,
  Subcategory,
  ValidatedCatalogQuery,
} from "./types";

export const DEFAULT_CATALOG_PAGE_SIZE = 24;
export const MAX_CATALOG_PAGE_SIZE = 48;
export const MAX_PRICE_PAISE = 10_000_000; // ₹1,00,000 upper guard

const VALID_SORT_OPTIONS: ReadonlySet<CatalogSortOption> = new Set([
  "relevance",
  "merchandising",
  "price_asc",
  "price_desc",
  "discount_desc",
  "name_asc",
  "name_desc",
]);

function sanitizeSlugParam(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 80) return undefined;
  return /^[a-z0-9-]+$/.test(trimmed) ? trimmed : undefined;
}

function parseNonNegativeRupeesToPaise(raw: unknown): number | undefined {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0) return undefined;
    return Math.min(Math.round(raw * 100), MAX_PRICE_PAISE);
  }
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || !/^\d+(\.\d{1,2})?$/.test(trimmed)) return undefined;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return Math.min(Math.round(num * 100), MAX_PRICE_PAISE);
}

function parsePaiseInt(raw: unknown): number | undefined {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw < 0) {
    return undefined;
  }
  return Math.min(Math.round(raw), MAX_PRICE_PAISE);
}

function parsePositiveInt(raw: unknown, fallback: number, max: number): number {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 1) return fallback;
    return Math.min(Math.floor(raw), max);
  }
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return fallback;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export type RawCatalogSearchParams = Record<
  string,
  string | string[] | undefined
>;

function getSingleParam(
  params: RawCatalogSearchParams,
  key: string,
): string | undefined {
  const val = params[key];
  if (typeof val === "string") return val;
  if (Array.isArray(val)) return val[0];
  return undefined;
}

export function parseCatalogSearchParams(
  rawParams: RawCatalogSearchParams,
  defaults?: Partial<CatalogQueryInput>,
): CatalogQueryInput {
  const qRaw = getSingleParam(rawParams, "q");
  const q =
    typeof qRaw === "string"
      ? qRaw.slice(0, MAX_SEARCH_QUERY_LENGTH).trim()
      : defaults?.q;

  const categorySlug =
    sanitizeSlugParam(getSingleParam(rawParams, "category")) ??
    defaults?.categorySlug;
  const subcategorySlug =
    sanitizeSlugParam(getSingleParam(rawParams, "sub")) ??
    defaults?.subcategorySlug;
  const brandSlug =
    sanitizeSlugParam(getSingleParam(rawParams, "brand")) ??
    defaults?.brandSlug;

  const minPricePaise =
    parseNonNegativeRupeesToPaise(getSingleParam(rawParams, "minPrice")) ??
    defaults?.minPricePaise;
  const maxPricePaise =
    parseNonNegativeRupeesToPaise(getSingleParam(rawParams, "maxPrice")) ??
    defaults?.maxPricePaise;

  const inStockParam = getSingleParam(rawParams, "inStock");
  const inStockOnly =
    inStockParam === "1" || inStockParam === "true"
      ? true
      : inStockParam === "0" || inStockParam === "false"
        ? false
        : defaults?.inStockOnly;

  const discountParam = getSingleParam(rawParams, "discount");
  const discountedOnly =
    discountParam === "1" || discountParam === "true"
      ? true
      : discountParam === "0" || discountParam === "false"
        ? false
        : defaults?.discountedOnly;

  const sortRaw = getSingleParam(rawParams, "sort") as
    CatalogSortOption | undefined;
  const sort =
    sortRaw && VALID_SORT_OPTIONS.has(sortRaw) ? sortRaw : defaults?.sort;

  const page = parsePositiveInt(
    getSingleParam(rawParams, "page"),
    defaults?.page ?? 1,
    1000,
  );
  const moreParam = getSingleParam(rawParams, "more");
  const cumulative = moreParam === "1" || moreParam === "true";

  return {
    q,
    categorySlug,
    subcategorySlug,
    brandSlug,
    minPricePaise,
    maxPricePaise,
    inStockOnly,
    discountedOnly,
    offersOnly: defaults?.offersOnly,
    sort,
    page,
    pageSize: defaults?.pageSize,
    cumulative,
  };
}

export function buildCatalogSearchQueryString(
  query: Partial<CatalogQueryInput>,
): string {
  const sp = new URLSearchParams();
  if (query.q && query.q.trim()) {
    sp.set("q", query.q.trim().slice(0, MAX_SEARCH_QUERY_LENGTH));
  }
  if (query.categorySlug) sp.set("category", query.categorySlug);
  if (query.subcategorySlug) sp.set("sub", query.subcategorySlug);
  if (query.brandSlug) sp.set("brand", query.brandSlug);
  if (
    typeof query.minPricePaise === "number" &&
    Number.isFinite(query.minPricePaise) &&
    query.minPricePaise > 0
  ) {
    sp.set("minPrice", String(Math.round(query.minPricePaise / 100)));
  }
  if (
    typeof query.maxPricePaise === "number" &&
    Number.isFinite(query.maxPricePaise) &&
    query.maxPricePaise >= 0
  ) {
    sp.set("maxPrice", String(Math.round(query.maxPricePaise / 100)));
  }
  if (query.inStockOnly) sp.set("inStock", "1");
  if (query.discountedOnly) sp.set("discount", "1");
  if (query.sort && query.sort !== "merchandising") {
    sp.set("sort", query.sort);
  }
  if (query.page && query.page > 1) {
    sp.set("page", String(query.page));
    if (query.cumulative) {
      sp.set("more", "1");
    }
  }
  return sp.toString();
}

export function validateCatalogQuery(
  input: CatalogQueryInput,
): ValidatedCatalogQuery {
  const q = normalizeSearchText(input.q ?? "");
  const minPricePaise = parsePaiseInt(input.minPricePaise);
  const maxPricePaise = parsePaiseInt(input.maxPricePaise);
  const hasInvalidPriceRange =
    typeof minPricePaise === "number" &&
    typeof maxPricePaise === "number" &&
    minPricePaise > maxPricePaise;

  const requestedSort = input.sort;
  let sort: CatalogSortOption =
    requestedSort && VALID_SORT_OPTIONS.has(requestedSort)
      ? requestedSort
      : q
        ? "relevance"
        : "merchandising";
  if (sort === "relevance" && !q) {
    sort = "merchandising";
  }

  const pageSize = parsePositiveInt(
    input.pageSize,
    DEFAULT_CATALOG_PAGE_SIZE,
    MAX_CATALOG_PAGE_SIZE,
  );
  const page = parsePositiveInt(input.page, 1, 1000);

  return {
    q,
    categorySlug: sanitizeSlugParam(input.categorySlug),
    subcategorySlug: sanitizeSlugParam(input.subcategorySlug),
    brandSlug: sanitizeSlugParam(input.brandSlug),
    minPricePaise,
    maxPricePaise,
    inStockOnly: Boolean(input.inStockOnly),
    discountedOnly: Boolean(input.discountedOnly),
    offersOnly: Boolean(input.offersOnly),
    sort,
    page,
    pageSize,
    cumulative: Boolean(input.cumulative),
    hasInvalidPriceRange,
    wasPageClamped: false,
  };
}

export function getProductSellingPricePaise(product: Product): number {
  const variant = getActiveVariant(product);
  return variant?.pricing.sellingPricePaise ?? 0;
}

export function getProductDiscountPercent(product: Product): number | null {
  const variant = getActiveVariant(product);
  if (!variant) return null;
  return calculateDiscountPercent(
    variant.pricing.sellingPricePaise,
    variant.pricing.mrpPaise,
  );
}

export function isProductAvailable(product: Product): boolean {
  return isVariantAvailable(getActiveVariant(product));
}

export function queryCatalogProducts(params: {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  query: CatalogQueryInput;
  locale: CatalogLocale;
}): CatalogQueryResult {
  const validated = validateCatalogQuery(params.query);

  const categoriesBySlug: Record<string, Category> = {};
  const subcategoriesBySlug: Record<string, Subcategory> = {};
  for (const cat of params.categories) {
    categoriesBySlug[cat.slug] = cat;
    for (const sub of cat.subcategories ?? []) {
      subcategoriesBySlug[sub.slug] = sub;
    }
  }

  const matchedCategories = validated.q
    ? params.categories
        .map((c) => ({ c, score: scoreCategoryMatch(c, validated.q) }))
        .filter((e) => e.score > 0)
        .sort((a, b) => b.score - a.score || a.c.order - b.c.order)
        .map((e) => e.c)
    : [];

  const matchedBrands = validated.q
    ? params.brands
        .map((b) => ({ b, score: scoreBrandMatch(b, validated.q) }))
        .filter((e) => e.score > 0)
        .sort((a, b) => b.score - a.score || a.b.name.localeCompare(b.b.name))
        .map((e) => e.b)
    : [];

  // Scope base items (e.g. offers / category / brand / search) to derive available facets
  const scopedBase = params.products.filter((product) => {
    if (validated.offersOnly) {
      const hasDiscount = getProductDiscountPercent(product) !== null;
      if (!product.isDailyDeal && !hasDiscount) return false;
    }
    if (validated.q) {
      const score = scoreProductMatch(product, validated.q, {
        categoriesBySlug,
        subcategoriesBySlug,
      });
      if (score <= 0) return false;
    }
    return true;
  });

  const facetCategorySet = new Set<string>();
  const facetBrandSet = new Set<string>();
  let minObserved = Number.POSITIVE_INFINITY;
  let maxObserved = 0;

  for (const item of scopedBase) {
    facetCategorySet.add(item.categorySlug);
    facetBrandSet.add(item.brandSlug);
    const price = getProductSellingPricePaise(item);
    if (price > 0) {
      minObserved = Math.min(minObserved, price);
      maxObserved = Math.max(maxObserved, price);
    }
  }

  if (validated.hasInvalidPriceRange) {
    return {
      items: [],
      totalCount: 0,
      totalPages: 1,
      page: 1,
      pageSize: validated.pageSize,
      hasMore: false,
      appliedQuery: { ...validated, page: 1 },
      matchedCategories,
      matchedBrands,
      availableFacets: {
        categorySlugs: Array.from(facetCategorySet),
        brandSlugs: Array.from(facetBrandSet),
        minPricePaise: Number.isFinite(minObserved) ? minObserved : 0,
        maxPricePaise: maxObserved,
      },
    };
  }

  // Apply all explicit filters
  const filtered: Array<{
    product: Product;
    seedIndex: number;
    score: number;
  }> = [];

  params.products.forEach((product, seedIndex) => {
    if (validated.offersOnly) {
      const hasDiscount = getProductDiscountPercent(product) !== null;
      if (!product.isDailyDeal && !hasDiscount) return;
    }
    if (
      validated.categorySlug &&
      product.categorySlug !== validated.categorySlug
    ) {
      return;
    }
    if (
      validated.subcategorySlug &&
      product.subcategorySlug !== validated.subcategorySlug
    ) {
      return;
    }
    if (validated.brandSlug && product.brandSlug !== validated.brandSlug) {
      return;
    }
    const pricePaise = getProductSellingPricePaise(product);
    if (
      typeof validated.minPricePaise === "number" &&
      pricePaise < validated.minPricePaise
    ) {
      return;
    }
    if (
      typeof validated.maxPricePaise === "number" &&
      pricePaise > validated.maxPricePaise
    ) {
      return;
    }
    if (validated.inStockOnly && !isProductAvailable(product)) {
      return;
    }
    if (
      validated.discountedOnly &&
      getProductDiscountPercent(product) === null
    ) {
      return;
    }

    let score = 0;
    if (validated.q) {
      score = scoreProductMatch(product, validated.q, {
        categoriesBySlug,
        subcategoriesBySlug,
      });
      if (score <= 0) return;
    }

    filtered.push({ product, seedIndex, score });
  });

  // Sort deterministically, keeping unavailable products last by default
  filtered.sort((a, b) => {
    const aAvail = isProductAvailable(a.product);
    const bAvail = isProductAvailable(b.product);
    if (aAvail !== bAvail) {
      return aAvail ? -1 : 1;
    }

    switch (validated.sort) {
      case "relevance": {
        if (b.score !== a.score) return b.score - a.score;
        return a.seedIndex - b.seedIndex;
      }
      case "price_asc": {
        const diff =
          getProductSellingPricePaise(a.product) -
          getProductSellingPricePaise(b.product);
        if (diff !== 0) return diff;
        break;
      }
      case "price_desc": {
        const diff =
          getProductSellingPricePaise(b.product) -
          getProductSellingPricePaise(a.product);
        if (diff !== 0) return diff;
        break;
      }
      case "discount_desc": {
        const dA = getProductDiscountPercent(a.product) ?? -1;
        const dB = getProductDiscountPercent(b.product) ?? -1;
        if (dB !== dA) return dB - dA;
        break;
      }
      case "name_asc": {
        const nA = getLocalizedText(a.product.name, params.locale);
        const nB = getLocalizedText(b.product.name, params.locale);
        const cmp = nA.localeCompare(
          nB,
          params.locale === "hi" ? "hi-IN" : "en-IN",
        );
        if (cmp !== 0) return cmp;
        break;
      }
      case "name_desc": {
        const nA = getLocalizedText(a.product.name, params.locale);
        const nB = getLocalizedText(b.product.name, params.locale);
        const cmp = nB.localeCompare(
          nA,
          params.locale === "hi" ? "hi-IN" : "en-IN",
        );
        if (cmp !== 0) return cmp;
        break;
      }
      case "merchandising":
      default: {
        const aBoost =
          (a.product.isBestSeller ? 2 : 0) + (a.product.isDailyDeal ? 1 : 0);
        const bBoost =
          (b.product.isBestSeller ? 2 : 0) + (b.product.isDailyDeal ? 1 : 0);
        if (bBoost !== aBoost) return bBoost - aBoost;
        break;
      }
    }

    return (
      a.seedIndex - b.seedIndex || a.product.id.localeCompare(b.product.id)
    );
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / validated.pageSize));
  const clampedPage = Math.min(Math.max(1, validated.page), totalPages);
  const wasPageClamped = clampedPage !== validated.page;

  const startIndex = validated.cumulative
    ? 0
    : (clampedPage - 1) * validated.pageSize;
  const endIndex = clampedPage * validated.pageSize;

  const items = filtered.slice(startIndex, endIndex).map((e) => e.product);

  return {
    items,
    totalCount,
    totalPages,
    page: clampedPage,
    pageSize: validated.pageSize,
    hasMore: clampedPage < totalPages,
    appliedQuery: {
      ...validated,
      page: clampedPage,
      wasPageClamped,
    },
    matchedCategories,
    matchedBrands,
    availableFacets: {
      categorySlugs: Array.from(facetCategorySet),
      brandSlugs: Array.from(facetBrandSet),
      minPricePaise: Number.isFinite(minObserved) ? minObserved : 0,
      maxPricePaise: maxObserved,
    },
  };
}
