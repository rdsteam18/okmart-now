"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { buildCatalogSearchQueryString } from "@/lib/catalog/query";
import type {
  Brand,
  CatalogQueryInput,
  CatalogQueryResult,
  CatalogSortOption,
  Category,
} from "@/lib/catalog/types";
import type { PopularSearchPreset } from "@/lib/data/demo-catalog";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CatalogEmptyState } from "./catalog-empty-state";
import {
  type ActiveFilterChip,
  type CatalogFilterDraft,
  CatalogFilters,
} from "./catalog-filters";
import { CatalogPagination } from "./catalog-pagination";
import { CatalogToolbar } from "./catalog-toolbar";
import { ProductGrid } from "./product-grid";

interface CatalogListingViewProps {
  result: CatalogQueryResult;
  allCategories: Category[];
  allBrands: Brand[];
  categorySidebar?: React.ReactNode;
  showCategoryFilter?: boolean;
  showBrandFilter?: boolean;
  showRelevanceSort?: boolean;
  showDesktopFilterPanel?: boolean;
  lockCategory?: boolean;
  lockBrand?: boolean;
  emptyMode?: "default" | "offers" | "search";
  suggestedSearches?: PopularSearchPreset[];
}

export function CatalogListingView({
  result,
  allCategories,
  allBrands,
  categorySidebar,
  showCategoryFilter = true,
  showBrandFilter = true,
  showRelevanceSort = false,
  showDesktopFilterPanel = true,
  lockCategory = false,
  lockBrand = false,
  emptyMode = "default",
  suggestedSearches,
}: CatalogListingViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = React.useTransition();
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const { appliedQuery } = result;
  const hasDesktopLeftRail = Boolean(categorySidebar) || showDesktopFilterPanel;

  const toUrlQuery = (overrides: Partial<CatalogQueryInput>): string => {
    const merged: Partial<CatalogQueryInput> = {
      q: appliedQuery.q || undefined,
      categorySlug: lockCategory ? undefined : appliedQuery.categorySlug,
      subcategorySlug: appliedQuery.subcategorySlug,
      brandSlug: lockBrand ? undefined : appliedQuery.brandSlug,
      minPricePaise: appliedQuery.minPricePaise,
      maxPricePaise: appliedQuery.maxPricePaise,
      inStockOnly: appliedQuery.inStockOnly,
      discountedOnly: appliedQuery.discountedOnly,
      sort: appliedQuery.sort,
      page: appliedQuery.page,
      cumulative: appliedQuery.cumulative,
      ...overrides,
    };
    return buildCatalogSearchQueryString(merged);
  };

  const navigateWithOverrides = (overrides: Partial<CatalogQueryInput>) => {
    const qs = toUrlQuery(overrides);
    const target = qs ? `${pathname}?${qs}` : pathname;
    startTransition(() => {
      router.push(target);
    });
  };

  const handleApplyFilters = (draft: CatalogFilterDraft) => {
    const minPaise = draft.minPriceRupees.trim()
      ? Math.round(Number(draft.minPriceRupees.trim()) * 100)
      : undefined;
    const maxPaise = draft.maxPriceRupees.trim()
      ? Math.round(Number(draft.maxPriceRupees.trim()) * 100)
      : undefined;

    navigateWithOverrides({
      categorySlug: lockCategory ? undefined : draft.categorySlug,
      brandSlug: lockBrand ? undefined : draft.brandSlug,
      minPricePaise: minPaise,
      maxPricePaise: maxPaise,
      inStockOnly: draft.inStockOnly,
      discountedOnly: draft.discountedOnly,
      page: 1,
      cumulative: false,
    });
  };

  const handleResetFilters = () => {
    navigateWithOverrides({
      categorySlug: undefined,
      subcategorySlug: undefined,
      brandSlug: undefined,
      minPricePaise: undefined,
      maxPricePaise: undefined,
      inStockOnly: false,
      discountedOnly: false,
      page: 1,
      cumulative: false,
    });
  };

  const handleRemoveFilter = (key: ActiveFilterChip["key"]) => {
    const patch: Partial<CatalogQueryInput> = { page: 1, cumulative: false };
    if (key === "category") patch.categorySlug = undefined;
    if (key === "subcategory") patch.subcategorySlug = undefined;
    if (key === "brand") patch.brandSlug = undefined;
    if (key === "minPrice") patch.minPricePaise = undefined;
    if (key === "maxPrice") patch.maxPricePaise = undefined;
    if (key === "inStock") patch.inStockOnly = false;
    if (key === "discounted") patch.discountedOnly = false;
    navigateWithOverrides(patch);
  };

  const handleSortChange = (sort: CatalogSortOption) => {
    navigateWithOverrides({ sort, page: 1, cumulative: false });
  };

  const buildPageHref = (pageNum: number, cumulative = false): string => {
    const qs = toUrlQuery({ page: pageNum, cumulative });
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const handleLoadMore = () => {
    if (!result.hasMore) return;
    navigateWithOverrides({
      page: result.page + 1,
      cumulative: true,
    });
  };

  const emptyTitle = appliedQuery.hasInvalidPriceRange
    ? dict.catalog.invalidPriceRange
    : emptyMode === "offers"
      ? dict.catalog.emptyOffersTitle
      : emptyMode === "search"
        ? dict.catalog.noSearchResultsTitle
        : dict.catalog.emptyTitle;

  const emptyDescription = appliedQuery.hasInvalidPriceRange
    ? dict.catalog.emptyDescription
    : emptyMode === "offers"
      ? dict.catalog.emptyOffersDescription
      : emptyMode === "search"
        ? dict.catalog.noSearchResultsDescription
        : dict.catalog.emptyDescription;

  return (
    <div className="space-y-4">
      {categorySidebar ? (
        <div className="lg:hidden">{categorySidebar}</div>
      ) : null}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {hasDesktopLeftRail ? (
          <aside
            aria-label={
              categorySidebar
                ? dict.catalog.subcategoriesHeading
                : dict.catalog.filtersHeading
            }
            className="hidden w-64 shrink-0 space-y-4 lg:block"
          >
            {categorySidebar}
            {showDesktopFilterPanel ? (
              <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]">
                <h2 className="mb-3 text-sm font-bold text-[var(--okmart-fg)]">
                  {dict.catalog.filtersHeading}
                </h2>
                <CatalogFilters
                  key={JSON.stringify(appliedQuery)}
                  idPrefix="desktop-filter"
                  appliedQuery={appliedQuery}
                  categories={allCategories}
                  brands={allBrands}
                  showCategoryFilter={showCategoryFilter}
                  showBrandFilter={showBrandFilter}
                  onApply={handleApplyFilters}
                  onReset={handleResetFilters}
                />
              </div>
            ) : null}
          </aside>
        ) : null}

        <div className="min-w-0 flex-1 space-y-4">
          <CatalogToolbar
            totalCount={result.totalCount}
            appliedQuery={appliedQuery}
            categories={allCategories}
            brands={allBrands}
            showCategoryFilter={showCategoryFilter}
            showBrandFilter={showBrandFilter}
            showRelevanceSort={showRelevanceSort}
            lockCategory={lockCategory}
            lockBrand={lockBrand}
            mobileFilterOpen={mobileFilterOpen}
            onMobileFilterOpenChange={setMobileFilterOpen}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
            onRemoveFilter={handleRemoveFilter}
            onSortChange={handleSortChange}
          />

          {result.items.length === 0 ? (
            <CatalogEmptyState
              title={emptyTitle}
              description={emptyDescription}
              actionLabel={
                emptyMode === "search" && appliedQuery.q
                  ? dict.catalog.clearQuery
                  : dict.catalog.resetFilters
              }
              onAction={
                emptyMode === "search" && appliedQuery.q
                  ? () => {
                      startTransition(() => {
                        router.push("/search");
                      });
                    }
                  : handleResetFilters
              }
              suggestedSearches={
                emptyMode === "search" ? suggestedSearches : undefined
              }
            />
          ) : (
            <>
              <h2 className="sr-only">{dict.catalog.productsCountPlural}</h2>
              <ProductGrid
                products={result.items}
                hasSidebar={hasDesktopLeftRail}
              />
              <CatalogPagination
                currentPage={result.page}
                totalPages={result.totalPages}
                totalCount={result.totalCount}
                displayedCount={result.items.length}
                hasMore={result.hasMore}
                isLoading={isPending}
                buildPageHref={buildPageHref}
                onLoadMore={handleLoadMore}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
