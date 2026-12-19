"use client";
import { PublicStock } from "./public-stock";
import Link from "next/link";
import { useFeatures } from "@okmart/ui/features";
import { Badge, EmptyState } from "@okmart/ui";
import type { StorefrontHomepageData } from "@/lib/adapters/storefront-data-adapter";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { BrandCollection } from "./brand-collection";
import { CategoryGrid } from "./category-grid";
import { HeroCarousel } from "./hero-carousel";
import {
  MerchantBenefitsSection,
  PromoBannerSection,
} from "./merchant-benefits";
import { ProductCollectionSection } from "./product-collection-section";

interface HomepageRendererProps {
  data: StorefrontHomepageData;
  isDev: boolean;
}

export function HomepageRenderer({ data, isDev }: HomepageRendererProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const { config, categories, brands, collectionsById, productsByCategory } =
    data;

  if (flags.pos && flags.catalog && !data.isDemoMode) return <PublicStock />;
  if (!data.isDemoMode && config.sections.length === 0) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
          OKmart Now
        </h1>
        <EmptyState
          title={dict.home.unconfiguredTitle}
          description={dict.home.unconfiguredDescription}
        />
      </div>
    );
  }

  return (
    <div className="shop-home mx-auto max-w-7xl space-y-5 px-3 pb-8 pt-2 sm:space-y-7 sm:px-6">
      <div className="flex items-center gap-3 text-xs">
        <h1 className="sr-only">{dict.brandTagline}</h1>
        {data.isDemoMode && (
          <>
            <Badge variant="outline">{dict.home.demoBadge}</Badge>
            <span className="text-[var(--okmart-muted-fg)]">
              {locale === "hi"
                ? "सैंपल सामान · कोई असली भुगतान नहीं"
                : "Sample products · No real payments"}
            </span>
          </>
        )}
        {isDev && (
          <Link
            href="/dev-preview"
            className="ml-auto hidden md:inline underline"
          >
            Component Preview (Dev)
          </Link>
        )}
      </div>
      {flags.pos && flags.catalog && <PublicStock compact />}
      {!flags.catalog && (
        <div className="rounded-xl border bg-[var(--okmart-surface)] p-6">
          {locale === "hi"
            ? "कैटलॉग अभी उपलब्ध नहीं है"
            : "The catalog is currently unavailable."}
        </div>
      )}
      {config.sections.map((section) => {
        if (!flags.catalog) return null;
        if (
          !flags.banners &&
          ["hero_carousel", "promo_banner"].includes(section.type)
        )
          return null;
        if (
          !flags.deals &&
          (section.type === "daily_deals" || section.viewAllHref === "/offers")
        )
          return null;
        if (!flags.brands && section.type === "brand_collection") return null;
        if (!flags.recommendations && section.type === "recommendations")
          return null;
        if (!flags.orders && section.type === "buy_again") return null;
        switch (section.type) {
          case "hero_carousel":
            return (
              <HeroCarousel
                key={section.id}
                banners={config.banners
                  .filter((b) => flags.deals || b.ctaHref !== "/offers")
                  .slice(0, section.itemLimit)}
                autoplayMs={config.heroAutoplayMs}
              />
            );

          case "promo_banner":
            return config.promoBanner ? (
              <PromoBannerSection
                key={section.id}
                banner={config.promoBanner}
              />
            ) : null;

          case "category_grid":
            return (
              <CategoryGrid
                key={section.id}
                section={section}
                categories={categories}
              />
            );

          case "buy_again":
            if (!data.hasPurchaseHistory) return null;
            return (
              <ProductCollectionSection
                key={section.id}
                section={section}
                products={
                  section.collectionRef
                    ? (collectionsById[section.collectionRef] ?? [])
                    : []
                }
              />
            );

          case "daily_deals":
          case "best_sellers":
          case "recommendations": {
            const products = section.collectionRef
              ? (collectionsById[section.collectionRef] ?? [])
              : [];
            if (section.type === "recommendations" && products.length === 0) {
              return null;
            }
            return (
              <ProductCollectionSection
                key={section.id}
                section={section}
                products={products}
              />
            );
          }

          case "product_collection": {
            const products = section.categoryRef
              ? (productsByCategory[section.categoryRef] ?? [])
              : section.collectionRef
                ? (collectionsById[section.collectionRef] ?? [])
                : [];
            return (
              <ProductCollectionSection
                key={section.id}
                section={section}
                products={products}
              />
            );
          }

          case "brand_collection":
            return (
              <BrandCollection
                key={section.id}
                section={section}
                brands={brands}
              />
            );

          case "merchant_benefits":
            return (
              <MerchantBenefitsSection
                key={section.id}
                section={section}
                benefits={config.benefits}
              />
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
