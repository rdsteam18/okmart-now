import { localStock } from "@okmart/db/server";
import {
  type RawCatalogSearchParams,
  parseCatalogSearchParams,
  queryCatalogProducts,
} from "../catalog/query";
import { getRelatedProducts } from "../catalog/related";
import { buildSearchSuggestions } from "../catalog/search";
import type {
  Brand,
  CatalogLocale,
  CatalogQueryResult,
  Category,
  Product,
  SearchSuggestionsResult,
  Subcategory,
} from "../catalog/types";
import {
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_COLLECTIONS,
  DEMO_HOMEPAGE_CONFIG,
  DEMO_POPULAR_SEARCHES,
  DEMO_PRODUCTS,
  type PopularSearchPreset,
} from "../data/demo-catalog";
import type { HeroBannerConfig, HomepageConfig } from "../homepage/types";
import { validateHomepageConfig } from "../homepage/validator";

export interface StorefrontHomepageData {
  isDemoMode: boolean;
  hasDatabaseConnection: boolean;
  hasPurchaseHistory: boolean;
  config: HomepageConfig;
  categories: Category[];
  brands: Brand[];
  productsById: Record<string, Product>;
  collectionsById: Record<string, Product[]>;
  productsByCategory: Record<string, Product[]>;
}

export interface CatalogSnapshot {
  isDemoMode: boolean;
  hasDatabaseConnection: boolean;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  banners: HeroBannerConfig[];
  popularSearches: PopularSearchPreset[];
}

export interface CategoryListingData {
  isDemoMode: boolean;
  notFound: boolean;
  category?: Category;
  activeSubcategory?: Subcategory;
  allCategories: Category[];
  allBrands: Brand[];
  result?: CatalogQueryResult;
}

export interface BrandListingData {
  isDemoMode: boolean;
  notFound: boolean;
  brand?: Brand;
  allCategories: Category[];
  allBrands: Brand[];
  result?: CatalogQueryResult;
}

export interface OffersListingData {
  isDemoMode: boolean;
  banners: HeroBannerConfig[];
  allCategories: Category[];
  allBrands: Brand[];
  result: CatalogQueryResult;
}

export interface SearchListingData {
  isDemoMode: boolean;
  hasQuery: boolean;
  query: string;
  popularSearches: PopularSearchPreset[];
  allCategories: Category[];
  allBrands: Brand[];
  result: CatalogQueryResult;
}

export interface ProductDetailData {
  isDemoMode: boolean;
  notFound: boolean;
  product?: Product;
  category?: Category;
  subcategory?: Subcategory;
  brand?: Brand;
  relatedProducts: Product[];
  allProductsById: Record<string, Product>;
}

/**
 * Prevents silently loading demonstration inventory when running a production
 * deployment without a configured merchant database.
 */
export function isDemoCatalogAllowed(): boolean {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }
  return process.env.OKMART_ALLOW_DEMO_CATALOG === "true";
}

export function getCatalogSnapshot(): CatalogSnapshot {
  const hasDatabaseConnection = Boolean(process.env.DATABASE_URL?.trim());
  const useDemo = !hasDatabaseConnection && isDemoCatalogAllowed();

  if (!useDemo) {
    return {
      isDemoMode: false,
      hasDatabaseConnection,
      categories: [],
      brands: [],
      products: [],
      banners: [],
      popularSearches: [],
    };
  }

  const pos = localStock();
  return {
    isDemoMode: true,
    hasDatabaseConnection: false,
    categories: DEMO_CATEGORIES.filter((c) => c.visible).sort(
      (a, b) => a.order - b.order,
    ),
    brands: DEMO_BRANDS.filter((b) => b.visible),
    products: !pos?.publish
      ? DEMO_PRODUCTS
      : DEMO_PRODUCTS.map((p) => ({
          ...p,
          variants: p.variants.map((v) => {
            const row = pos.match(v.sku ?? "", v.barcode ?? "");
            const inStock = Boolean(row && row.stock > 0);
            return {
              ...v,
              pricing: {
                ...v.pricing,
                sellingPricePaise:
                  row?.pricePaise ?? v.pricing.sellingPricePaise,
              },
              availability: {
                inStock,
                stockStatus: inStock
                  ? ("in_stock" as const)
                  : ("out_of_stock" as const),
              },
            };
          }),
        })),
    banners: validateHomepageConfig(DEMO_HOMEPAGE_CONFIG).banners,
    popularSearches: DEMO_POPULAR_SEARCHES,
  };
}

export function getStorefrontHomepageData(): StorefrontHomepageData {
  const snapshot = getCatalogSnapshot();

  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      hasDatabaseConnection: snapshot.hasDatabaseConnection,
      hasPurchaseHistory: false,
      config: validateHomepageConfig({
        isDemoConfig: false,
        heroAutoplayMs: 6000,
        banners: [],
        benefits: [],
        sections: [],
      }),
      categories: [],
      brands: [],
      productsById: {},
      collectionsById: {},
      productsByCategory: {},
    };
  }

  const productsById: Record<string, Product> = {};
  const productsByCategory: Record<string, Product[]> = {};

  for (const product of snapshot.products) {
    productsById[product.id] = product;
    const list = productsByCategory[product.categorySlug] ?? [];
    list.push(product);
    productsByCategory[product.categorySlug] = list;
  }

  // Enrich multi-category storefront showcase sections cleanly using existing catalog data.
  productsByCategory["atta-rice-dal"] = [
    ...(productsByCategory["atta-rice-dal"] ?? []),
    ...(productsByCategory["oil-ghee-masala"] ?? []),
  ];
  productsByCategory["snacks-biscuits"] = [
    ...(productsByCategory["snacks-biscuits"] ?? []),
    ...(productsByCategory["cold-drinks-juices"] ?? []),
  ];
  productsByCategory["household-essentials"] = [
    ...(productsByCategory["household-essentials"] ?? []),
    ...(productsByCategory["cleaning-supplies"] ?? []),
  ];

  const collectionsById: Record<string, Product[]> = {};
  for (const col of DEMO_COLLECTIONS) {
    collectionsById[col.id] = col.productIds
      .map((id) => productsById[id])
      .filter((p): p is Product => Boolean(p));
  }

  return {
    isDemoMode: true,
    hasDatabaseConnection: false,
    hasPurchaseHistory: false,
    config: validateHomepageConfig(DEMO_HOMEPAGE_CONFIG),
    categories: snapshot.categories,
    brands: snapshot.brands,
    productsById,
    collectionsById,
    productsByCategory,
  };
}

export function getCategoryListingData(
  slug: string,
  rawSearchParams: RawCatalogSearchParams,
  locale: CatalogLocale,
): CategoryListingData {
  const snapshot = getCatalogSnapshot();
  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      notFound: false,
      allCategories: [],
      allBrands: [],
    };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  let matchedCategory = snapshot.categories.find(
    (c) => c.slug === normalizedSlug,
  );
  let matchedSub: Subcategory | undefined;

  if (!matchedCategory) {
    for (const cat of snapshot.categories) {
      const sub = cat.subcategories?.find((s) => s.slug === normalizedSlug);
      if (sub) {
        matchedCategory = cat;
        matchedSub = sub;
        break;
      }
    }
  }

  if (!matchedCategory) {
    return {
      isDemoMode: true,
      notFound: true,
      allCategories: snapshot.categories,
      allBrands: snapshot.brands,
    };
  }

  const parsed = parseCatalogSearchParams(rawSearchParams);
  if (!matchedSub && parsed.subcategorySlug) {
    matchedSub = matchedCategory.subcategories?.find(
      (s) => s.slug === parsed.subcategorySlug,
    );
  }

  const result = queryCatalogProducts({
    products: snapshot.products,
    categories: snapshot.categories,
    brands: snapshot.brands,
    query: {
      ...parsed,
      categorySlug: matchedCategory.slug,
      subcategorySlug: matchedSub?.slug,
    },
    locale,
  });

  return {
    isDemoMode: true,
    notFound: false,
    category: matchedCategory,
    activeSubcategory: matchedSub,
    allCategories: snapshot.categories,
    allBrands: snapshot.brands,
    result,
  };
}

export function getBrandListingData(
  slug: string,
  rawSearchParams: RawCatalogSearchParams,
  locale: CatalogLocale,
): BrandListingData {
  const snapshot = getCatalogSnapshot();
  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      notFound: false,
      allCategories: [],
      allBrands: [],
    };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  const brand = snapshot.brands.find((b) => b.slug === normalizedSlug);

  if (!brand) {
    return {
      isDemoMode: true,
      notFound: true,
      allCategories: snapshot.categories,
      allBrands: snapshot.brands,
    };
  }

  const parsed = parseCatalogSearchParams(rawSearchParams);
  const result = queryCatalogProducts({
    products: snapshot.products,
    categories: snapshot.categories,
    brands: snapshot.brands,
    query: {
      ...parsed,
      brandSlug: brand.slug,
    },
    locale,
  });

  return {
    isDemoMode: true,
    notFound: false,
    brand,
    allCategories: snapshot.categories,
    allBrands: snapshot.brands,
    result,
  };
}

export function getOffersListingData(
  rawSearchParams: RawCatalogSearchParams,
  locale: CatalogLocale,
): OffersListingData {
  const snapshot = getCatalogSnapshot();
  const parsed = parseCatalogSearchParams(rawSearchParams, {
    offersOnly: true,
    sort: "discount_desc",
  });

  const result = queryCatalogProducts({
    products: snapshot.products,
    categories: snapshot.categories,
    brands: snapshot.brands,
    query: {
      ...parsed,
      offersOnly: true,
    },
    locale,
  });

  return {
    isDemoMode: snapshot.isDemoMode,
    banners: snapshot.banners,
    allCategories: snapshot.categories,
    allBrands: snapshot.brands,
    result,
  };
}

export function getSearchListingData(
  rawSearchParams: RawCatalogSearchParams,
  locale: CatalogLocale,
): SearchListingData {
  const snapshot = getCatalogSnapshot();
  const parsed = parseCatalogSearchParams(rawSearchParams, {
    sort: "relevance",
  });
  const queryText = parsed.q ?? "";
  const hasQuery = queryText.trim().length > 0;

  const result = hasQuery
    ? queryCatalogProducts({
        products: snapshot.products,
        categories: snapshot.categories,
        brands: snapshot.brands,
        query: parsed,
        locale,
      })
    : queryCatalogProducts({
        products: [],
        categories: snapshot.categories,
        brands: snapshot.brands,
        query: { ...parsed, q: "" },
        locale,
      });

  return {
    isDemoMode: snapshot.isDemoMode,
    hasQuery,
    query: queryText,
    popularSearches: snapshot.popularSearches,
    allCategories: snapshot.categories,
    allBrands: snapshot.brands,
    result,
  };
}

export function getCatalogSuggestionsData(
  rawQuery: string,
  locale: CatalogLocale,
): SearchSuggestionsResult {
  const snapshot = getCatalogSnapshot();
  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      query: "",
      products: [],
      categories: [],
      brands: [],
    };
  }

  const built = buildSearchSuggestions({
    products: snapshot.products,
    categories: snapshot.categories,
    brands: snapshot.brands,
    rawQuery,
    locale,
  });

  return {
    isDemoMode: true,
    ...built,
  };
}

export function getProductDetailData(slug: string): ProductDetailData {
  const snapshot = getCatalogSnapshot();
  if (!snapshot.isDemoMode) {
    return {
      isDemoMode: false,
      notFound: false,
      relatedProducts: [],
      allProductsById: {},
    };
  }

  const normalizedSlug = slug.trim().toLowerCase();
  const visibleProducts = snapshot.products.filter((p) => p.visible !== false);
  const product = visibleProducts.find((p) => p.slug === normalizedSlug);

  if (!product) {
    return {
      isDemoMode: true,
      notFound: true,
      relatedProducts: [],
      allProductsById: {},
    };
  }

  const category = snapshot.categories.find(
    (c) => c.slug === product.categorySlug,
  );
  const subcategory = product.subcategorySlug
    ? category?.subcategories?.find((s) => s.slug === product.subcategorySlug)
    : undefined;
  const brand = snapshot.brands.find((b) => b.slug === product.brandSlug);
  const relatedProducts = getRelatedProducts(product, visibleProducts, 8);

  const allProductsById: Record<string, Product> = {};
  for (const p of visibleProducts) {
    allProductsById[p.id] = p;
  }

  return {
    isDemoMode: true,
    notFound: false,
    product,
    category,
    subcategory,
    brand,
    relatedProducts,
    allProductsById,
  };
}
