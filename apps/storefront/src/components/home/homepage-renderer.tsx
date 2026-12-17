"use client";

import Link from "next/link";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  EmptyState,
} from "@okmart/ui";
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
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const { config, categories, brands, collectionsById, productsByCategory } =
    data;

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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>OKmart Now</Badge>
            <Badge variant="secondary">Customer Storefront</Badge>
            {data.isDemoMode ? (
              <Badge variant="outline">{dict.home.demoBadge}</Badge>
            ) : null}
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-2xl">
            {dict.brandTagline}
          </h1>
        </div>

        {isDev ? (
          <Button asChild variant="outline" size="sm">
            <Link href="/dev-preview">Component Preview (Dev)</Link>
          </Button>
        ) : null}
      </div>

      {data.isDemoMode ? (
        <Alert variant="info">
          <AlertTitle>{dict.home.demoBadge}</AlertTitle>
          <AlertDescription>{dict.home.demoNotice}</AlertDescription>
        </Alert>
      ) : null}

      {config.sections.map((section) => {
        switch (section.type) {
          case "hero_carousel":
            return (
              <HeroCarousel
                key={section.id}
                banners={config.banners.slice(0, section.itemLimit)}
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
