import type { LocalizedText, ProductImage } from "../catalog/types";

export const SUPPORTED_HOMEPAGE_SECTION_TYPES = [
  "hero_carousel",
  "promo_banner",
  "category_grid",
  "daily_deals",
  "product_collection",
  "best_sellers",
  "buy_again",
  "brand_collection",
  "recommendations",
  "merchant_benefits",
] as const;

export type HomepageSectionType =
  (typeof SUPPORTED_HOMEPAGE_SECTION_TYPES)[number];

export type HomepageLayoutVariant =
  "carousel" | "grid" | "horizontal" | "banner";

export interface HomepageSectionConfig {
  id: string;
  type: HomepageSectionType;
  title: LocalizedText;
  subtitle?: LocalizedText;
  enabled: boolean;
  order: number;
  layoutVariant: HomepageLayoutVariant;
  itemLimit: number;
  collectionRef?: string;
  categoryRef?: string;
  viewAllHref?: string;
  styleVariant?: "default" | "accent" | "subtle";
}

export interface HeroBannerConfig {
  id: string;
  badge?: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaLabel?: LocalizedText;
  ctaHref?: string;
  desktopImage: ProductImage;
  mobileImage: ProductImage;
}

export interface MerchantBenefitConfig {
  id: string;
  icon: "store" | "shield" | "tag";
  title: LocalizedText;
  description: LocalizedText;
}

export interface HomepageConfig {
  isDemoConfig: boolean;
  heroAutoplayMs: number;
  banners: HeroBannerConfig[];
  promoBanner?: HeroBannerConfig;
  benefits: MerchantBenefitConfig[];
  sections: HomepageSectionConfig[];
}
