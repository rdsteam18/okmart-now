import type { StorefrontLocale } from "../i18n/dictionary";

export interface LocalizedText {
  en: string;
  hi?: string;
}

export interface ProductImage {
  src: string;
  alt: LocalizedText;
  width: number;
  height: number;
}

export interface ProductPricing {
  /** Integer minor currency units (paise). */
  sellingPricePaise: number;
  /** Optional MRP in integer paise; only shown when > sellingPricePaise. */
  mrpPaise?: number;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface ProductAvailability {
  inStock: boolean;
  stockStatus: StockStatus;
}

export interface ProductVariant {
  id: string;
  label: LocalizedText;
  unitText: string;
  pricing: ProductPricing;
  availability: ProductAvailability;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  brandSlug: string;
  brandName: string;
  categorySlug: string;
  subcategorySlug?: string;
  sku?: string;
  barcode?: string;
  aliases?: string[];
  image: ProductImage;
  variants: ProductVariant[];
  defaultVariantId: string;
  badge?: LocalizedText;
  isBestSeller?: boolean;
  isDailyDeal?: boolean;
  isDemoData: true;
}

export interface Subcategory {
  slug: string;
  name: LocalizedText;
  parentSlug: string;
  order: number;
}

export interface Category {
  slug: string;
  name: LocalizedText;
  description?: LocalizedText;
  image: ProductImage;
  subcategoryRef?: string;
  subcategories?: Subcategory[];
  visible: boolean;
  order: number;
}

export interface Brand {
  slug: string;
  name: string;
  logo?: ProductImage;
  visible: boolean;
}

export interface MerchandisingCollection {
  id: string;
  slug: string;
  title: LocalizedText;
  productIds: string[];
}

export type CatalogSortOption =
  | "relevance"
  | "merchandising"
  | "price_asc"
  | "price_desc"
  | "discount_desc"
  | "name_asc"
  | "name_desc";

export interface CatalogQueryInput {
  q?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  brandSlug?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  inStockOnly?: boolean;
  discountedOnly?: boolean;
  offersOnly?: boolean;
  sort?: CatalogSortOption;
  page?: number;
  pageSize?: number;
  cumulative?: boolean;
}

export interface ValidatedCatalogQuery {
  q: string;
  categorySlug?: string;
  subcategorySlug?: string;
  brandSlug?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  inStockOnly: boolean;
  discountedOnly: boolean;
  offersOnly: boolean;
  sort: CatalogSortOption;
  page: number;
  pageSize: number;
  cumulative: boolean;
  hasInvalidPriceRange: boolean;
  wasPageClamped: boolean;
}

export interface CatalogAvailableFacets {
  categorySlugs: string[];
  brandSlugs: string[];
  minPricePaise: number;
  maxPricePaise: number;
}

export interface CatalogQueryResult {
  items: Product[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
  appliedQuery: ValidatedCatalogQuery;
  matchedCategories: Category[];
  matchedBrands: Brand[];
  availableFacets: CatalogAvailableFacets;
}

export interface SearchSuggestionsResult {
  isDemoMode: boolean;
  query: string;
  products: Product[];
  categories: Category[];
  brands: Brand[];
}

export type CatalogLocale = StorefrontLocale;
