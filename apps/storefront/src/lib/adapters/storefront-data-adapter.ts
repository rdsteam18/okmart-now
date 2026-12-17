import type { Brand, Category, Product } from "../catalog/types";
import {
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_COLLECTIONS,
  DEMO_HOMEPAGE_CONFIG,
  DEMO_PRODUCTS,
} from "../data/demo-catalog";
import type { HomepageConfig } from "../homepage/types";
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

export function getStorefrontHomepageData(): StorefrontHomepageData {
  const hasDatabaseConnection = Boolean(process.env.DATABASE_URL?.trim());
  const useDemo = !hasDatabaseConnection && isDemoCatalogAllowed();

  if (!useDemo) {
    return {
      isDemoMode: false,
      hasDatabaseConnection,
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

  for (const product of DEMO_PRODUCTS) {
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
    categories: DEMO_CATEGORIES.filter((c) => c.visible).sort(
      (a, b) => a.order - b.order,
    ),
    brands: DEMO_BRANDS.filter((b) => b.visible),
    productsById,
    collectionsById,
    productsByCategory,
  };
}
