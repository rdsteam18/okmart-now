"use client";

import Link from "next/link";
import { PromoBannerSection } from "@/components/home/merchant-benefits";
import { getLocalizedText } from "@/lib/catalog/format";
import type { Brand, CatalogQueryResult, Category } from "@/lib/catalog/types";
import type { HeroBannerConfig } from "@/lib/homepage/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CatalogEmptyState } from "./catalog-empty-state";
import { CatalogListingView } from "./catalog-listing-view";

interface OffersViewProps {
  isDemoMode: boolean;
  banners: HeroBannerConfig[];
  allCategories: Category[];
  allBrands: Brand[];
  result: CatalogQueryResult;
}

export function OffersView({
  isDemoMode,
  banners,
  allCategories,
  allBrands,
  result,
}: OffersViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (!isDemoMode) {
    return (
      <CatalogEmptyState
        title={dict.home.unconfiguredTitle}
        description={dict.home.unconfiguredDescription}
        actionLabel={dict.placeholder.backHome}
        actionHref="/"
      />
    );
  }

  return (
    <div className="space-y-6">
      {banners.length > 0 ? (
        <section
          aria-label={dict.catalog.offersTitle}
          className="grid gap-3 md:grid-cols-2"
        >
          {banners.slice(0, 2).map((banner) => (
            <PromoBannerSection key={banner.id} banner={banner} />
          ))}
        </section>
      ) : null}

      {allCategories.length > 0 ? (
        <nav
          aria-label={dict.catalog.categoryLabel}
          className="flex flex-wrap gap-2"
        >
          <Link
            href="/offers"
            className="inline-flex min-h-9 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3 text-xs font-medium text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]"
          >
            {dict.catalog.allCategoriesOption}
          </Link>
          {allCategories.slice(0, 6).map((cat) => (
            <Link
              key={cat.slug}
              href={`/offers?category=${encodeURIComponent(cat.slug)}`}
              className="inline-flex min-h-9 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3 text-xs font-medium text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]"
            >
              {getLocalizedText(cat.name, locale)}
            </Link>
          ))}
        </nav>
      ) : null}

      <CatalogListingView
        result={result}
        allCategories={allCategories}
        allBrands={allBrands}
        emptyMode="offers"
      />
    </div>
  );
}
