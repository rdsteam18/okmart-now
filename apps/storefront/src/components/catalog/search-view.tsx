"use client";

import Link from "next/link";
import { getLocalizedText } from "@/lib/catalog/format";
import type { Brand, CatalogQueryResult, Category } from "@/lib/catalog/types";
import type { PopularSearchPreset } from "@/lib/data/demo-catalog";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CatalogEmptyState } from "./catalog-empty-state";
import { CatalogListingView } from "./catalog-listing-view";

interface SearchViewProps {
  isDemoMode: boolean;
  hasQuery: boolean;
  query: string;
  popularSearches: PopularSearchPreset[];
  allCategories: Category[];
  allBrands: Brand[];
  result: CatalogQueryResult;
}

export function SearchView({
  isDemoMode,
  hasQuery,
  query,
  popularSearches,
  allCategories,
  allBrands,
  result,
}: SearchViewProps) {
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

  if (!hasQuery) {
    return (
      <CatalogEmptyState
        title={dict.catalog.missingQueryTitle}
        description={dict.catalog.missingQueryDescription}
        suggestedSearches={popularSearches}
      />
    );
  }

  const { matchedCategories, matchedBrands } = result;

  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--okmart-muted-fg)]">
        {dict.catalog.searchResultsFor}{" "}
        <span className="font-semibold text-[var(--okmart-fg)]">
          &ldquo;{query}&rdquo;
        </span>
      </p>

      {matchedCategories.length > 0 || matchedBrands.length > 0 ? (
        <div className="flex flex-wrap gap-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3.5 shadow-[var(--okmart-shadow-sm)]">
          {matchedCategories.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.catalog.matchedCategoriesHeading}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedCategories.slice(0, 4).map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/category/${cat.slug}`}
                    className="inline-flex min-h-9 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-bg)] px-3 text-xs font-medium text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)] hover:text-[var(--okmart-primary)]"
                  >
                    {getLocalizedText(cat.name, locale)}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {matchedBrands.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.catalog.matchedBrandsHeading}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedBrands.slice(0, 4).map((brand) => (
                  <Link
                    key={brand.slug}
                    href={`/brand/${brand.slug}`}
                    className="inline-flex min-h-9 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-bg)] px-3 text-xs font-medium text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)] hover:text-[var(--okmart-primary)]"
                  >
                    {brand.name}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <CatalogListingView
        result={result}
        allCategories={allCategories}
        allBrands={allBrands}
        showRelevanceSort
        emptyMode="search"
        suggestedSearches={popularSearches}
      />
    </div>
  );
}
