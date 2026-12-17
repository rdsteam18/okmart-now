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
  image: ProductImage;
  variants: ProductVariant[];
  defaultVariantId: string;
  badge?: LocalizedText;
  isBestSeller?: boolean;
  isDailyDeal?: boolean;
  isDemoData: true;
}

export interface Category {
  slug: string;
  name: LocalizedText;
  image: ProductImage;
  subcategoryRef?: string;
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

export type CatalogLocale = StorefrontLocale;
