"use client";

import type {
  Brand,
  CatalogSortOption,
  Category,
  ValidatedCatalogQuery,
} from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import {
  type ActiveFilterChip,
  ActiveFilters,
  type CatalogFilterDraft,
  MobileFilterSheet,
  countActiveFilters,
} from "./catalog-filters";
import { SortControl } from "./sort-control";

interface CatalogToolbarProps {
  totalCount: number;
  appliedQuery: ValidatedCatalogQuery;
  categories: Category[];
  brands: Brand[];
  showCategoryFilter?: boolean;
  showBrandFilter?: boolean;
  showRelevanceSort?: boolean;
  lockCategory?: boolean;
  lockBrand?: boolean;
  mobileFilterOpen: boolean;
  onMobileFilterOpenChange: (open: boolean) => void;
  onApplyFilters: (draft: CatalogFilterDraft) => void;
  onResetFilters: () => void;
  onRemoveFilter: (key: ActiveFilterChip["key"]) => void;
  onSortChange: (sort: CatalogSortOption) => void;
}

export function CatalogToolbar({
  totalCount,
  appliedQuery,
  categories,
  brands,
  showCategoryFilter = true,
  showBrandFilter = true,
  showRelevanceSort = false,
  lockCategory = false,
  lockBrand = false,
  mobileFilterOpen,
  onMobileFilterOpenChange,
  onApplyFilters,
  onResetFilters,
  onRemoveFilter,
  onSortChange,
}: CatalogToolbarProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const activeCount = countActiveFilters(appliedQuery, {
    lockCategory,
    lockBrand,
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3.5 py-2.5 shadow-[var(--okmart-shadow-sm)]">
        <p className="text-sm font-medium text-[var(--okmart-fg)] tabular-nums">
          <span className="font-bold">{totalCount}</span>{" "}
          <span className="text-[var(--okmart-muted-fg)]">
            {totalCount === 1
              ? dict.catalog.productsCountSingular
              : dict.catalog.productsCountPlural}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <MobileFilterSheet
            open={mobileFilterOpen}
            onOpenChange={onMobileFilterOpenChange}
            activeCount={activeCount}
            appliedQuery={appliedQuery}
            categories={categories}
            brands={brands}
            showCategoryFilter={showCategoryFilter}
            showBrandFilter={showBrandFilter}
            onApply={onApplyFilters}
            onReset={onResetFilters}
          />
          <SortControl
            value={appliedQuery.sort}
            showRelevance={showRelevanceSort}
            onChange={onSortChange}
          />
        </div>
      </div>

      <ActiveFilters
        appliedQuery={appliedQuery}
        categories={categories}
        brands={brands}
        lockCategory={lockCategory}
        lockBrand={lockBrand}
        onRemoveFilter={onRemoveFilter}
        onResetAll={onResetFilters}
      />
    </div>
  );
}
