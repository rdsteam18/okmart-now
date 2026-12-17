"use client";

import * as React from "react";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SlidersHorizontal,
  X,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type {
  Brand,
  Category,
  ValidatedCatalogQuery,
} from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export interface CatalogFilterDraft {
  categorySlug?: string;
  brandSlug?: string;
  minPriceRupees: string;
  maxPriceRupees: string;
  inStockOnly: boolean;
  discountedOnly: boolean;
}

export function buildFilterDraft(
  query: ValidatedCatalogQuery,
): CatalogFilterDraft {
  return {
    categorySlug: query.categorySlug,
    brandSlug: query.brandSlug,
    minPriceRupees:
      typeof query.minPricePaise === "number" && query.minPricePaise > 0
        ? String(Math.round(query.minPricePaise / 100))
        : "",
    maxPriceRupees:
      typeof query.maxPricePaise === "number"
        ? String(Math.round(query.maxPricePaise / 100))
        : "",
    inStockOnly: query.inStockOnly,
    discountedOnly: query.discountedOnly,
  };
}

export function countActiveFilters(
  query: ValidatedCatalogQuery,
  options: { lockCategory?: boolean; lockBrand?: boolean },
): number {
  let count = 0;
  if (!options.lockCategory && query.categorySlug) count++;
  if (!options.lockCategory && query.subcategorySlug) count++;
  if (!options.lockBrand && query.brandSlug) count++;
  if (typeof query.minPricePaise === "number" && query.minPricePaise > 0)
    count++;
  if (typeof query.maxPricePaise === "number") count++;
  if (query.inStockOnly) count++;
  if (query.discountedOnly) count++;
  return count;
}

interface CatalogFiltersProps {
  idPrefix: string;
  appliedQuery: ValidatedCatalogQuery;
  categories: Category[];
  brands: Brand[];
  showCategoryFilter?: boolean;
  showBrandFilter?: boolean;
  onApply: (draft: CatalogFilterDraft) => void;
  onReset: () => void;
}

export function CatalogFilters({
  idPrefix,
  appliedQuery,
  categories,
  brands,
  showCategoryFilter = true,
  showBrandFilter = true,
  onApply,
  onReset,
}: CatalogFiltersProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [draft, setDraft] = React.useState<CatalogFilterDraft>(() =>
    buildFilterDraft(appliedQuery),
  );
  const [rangeError, setRangeError] = React.useState<string | null>(() =>
    appliedQuery.hasInvalidPriceRange ? dict.catalog.invalidPriceRange : null,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = draft.minPriceRupees.trim()
      ? Number(draft.minPriceRupees.trim())
      : undefined;
    const maxVal = draft.maxPriceRupees.trim()
      ? Number(draft.maxPriceRupees.trim())
      : undefined;

    if (
      (minVal !== undefined && (!Number.isFinite(minVal) || minVal < 0)) ||
      (maxVal !== undefined && (!Number.isFinite(maxVal) || maxVal < 0)) ||
      (minVal !== undefined && maxVal !== undefined && minVal > maxVal)
    ) {
      setRangeError(dict.catalog.invalidPriceRange);
      return;
    }

    setRangeError(null);
    onApply(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {showCategoryFilter ? (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-cat-select`}>
            {dict.catalog.categoryLabel}
          </Label>
          <Select
            value={draft.categorySlug ?? "__all__"}
            onValueChange={(val) =>
              setDraft((prev) => ({
                ...prev,
                categorySlug: val === "__all__" ? undefined : val,
              }))
            }
          >
            <SelectTrigger id={`${idPrefix}-cat-select`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">
                {dict.catalog.allCategoriesOption}
              </SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.slug} value={cat.slug}>
                  {getLocalizedText(cat.name, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {showBrandFilter ? (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-brand-select`}>
            {dict.catalog.brandLabel}
          </Label>
          <Select
            value={draft.brandSlug ?? "__all__"}
            onValueChange={(val) =>
              setDraft((prev) => ({
                ...prev,
                brandSlug: val === "__all__" ? undefined : val,
              }))
            }
          >
            <SelectTrigger id={`${idPrefix}-brand-select`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">
                {dict.catalog.allBrandsOption}
              </SelectItem>
              {brands.map((brand) => (
                <SelectItem key={brand.slug} value={brand.slug}>
                  {brand.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-[var(--okmart-fg)]">
          {dict.catalog.priceRangeLabel}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor={`${idPrefix}-min-price`} className="sr-only">
              {dict.catalog.minPricePlaceholder}
            </Label>
            <Input
              id={`${idPrefix}-min-price`}
              type="number"
              min={0}
              max={100000}
              inputMode="numeric"
              value={draft.minPriceRupees}
              onChange={(e) => {
                setRangeError(null);
                setDraft((prev) => ({
                  ...prev,
                  minPriceRupees: e.target.value,
                }));
              }}
              placeholder={dict.catalog.minPricePlaceholder}
            />
          </div>
          <div>
            <Label htmlFor={`${idPrefix}-max-price`} className="sr-only">
              {dict.catalog.maxPricePlaceholder}
            </Label>
            <Input
              id={`${idPrefix}-max-price`}
              type="number"
              min={0}
              max={100000}
              inputMode="numeric"
              value={draft.maxPriceRupees}
              onChange={(e) => {
                setRangeError(null);
                setDraft((prev) => ({
                  ...prev,
                  maxPriceRupees: e.target.value,
                }));
              }}
              placeholder={dict.catalog.maxPricePlaceholder}
            />
          </div>
        </div>
        {rangeError ? (
          <p
            role="alert"
            className="text-xs font-medium text-[var(--okmart-error)]"
          >
            {rangeError}
          </p>
        ) : null}
      </div>

      <div className="space-y-2.5">
        <div className="flex min-h-10 items-center gap-2.5">
          <Checkbox
            id={`${idPrefix}-in-stock`}
            checked={draft.inStockOnly}
            onCheckedChange={(checked) =>
              setDraft((prev) => ({
                ...prev,
                inStockOnly: checked === true,
              }))
            }
          />
          <Label htmlFor={`${idPrefix}-in-stock`} className="cursor-pointer">
            {dict.catalog.inStockOnlyLabel}
          </Label>
        </div>

        <div className="flex min-h-10 items-center gap-2.5">
          <Checkbox
            id={`${idPrefix}-discounted`}
            checked={draft.discountedOnly}
            onCheckedChange={(checked) =>
              setDraft((prev) => ({
                ...prev,
                discountedOnly: checked === true,
              }))
            }
          />
          <Label htmlFor={`${idPrefix}-discounted`} className="cursor-pointer">
            {dict.catalog.discountedOnlyLabel}
          </Label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" size="sm" className="flex-1">
          {dict.catalog.applyFilters}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setRangeError(null);
            onReset();
          }}
        >
          {dict.catalog.resetFilters}
        </Button>
      </div>
    </form>
  );
}

interface MobileFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCount: number;
  appliedQuery: ValidatedCatalogQuery;
  categories: Category[];
  brands: Brand[];
  showCategoryFilter?: boolean;
  showBrandFilter?: boolean;
  onApply: (draft: CatalogFilterDraft) => void;
  onReset: () => void;
}

export function MobileFilterSheet({
  open,
  onOpenChange,
  activeCount,
  appliedQuery,
  categories,
  brands,
  showCategoryFilter = true,
  showBrandFilter = true,
  onApply,
  onReset,
}: MobileFilterSheetProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-11 gap-1.5 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{dict.catalog.filtersButton}</span>
          {activeCount > 0 ? (
            <Badge variant="default" className="ml-0.5 tabular-nums">
              {activeCount}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{dict.catalog.filtersHeading}</SheetTitle>
          <SheetDescription>
            {dict.catalog.filtersMobileDescription}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-5">
          <CatalogFilters
            key={JSON.stringify(appliedQuery)}
            idPrefix="mobile-filter"
            appliedQuery={appliedQuery}
            categories={categories}
            brands={brands}
            showCategoryFilter={showCategoryFilter}
            showBrandFilter={showBrandFilter}
            onApply={(draft) => {
              onApply(draft);
              onOpenChange(false);
            }}
            onReset={() => {
              onReset();
              onOpenChange(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export interface ActiveFilterChip {
  key:
    | "category"
    | "subcategory"
    | "brand"
    | "minPrice"
    | "maxPrice"
    | "inStock"
    | "discounted";
  label: string;
}

interface ActiveFiltersProps {
  appliedQuery: ValidatedCatalogQuery;
  categories: Category[];
  brands: Brand[];
  lockCategory?: boolean;
  lockBrand?: boolean;
  onRemoveFilter: (key: ActiveFilterChip["key"]) => void;
  onResetAll: () => void;
}

export function ActiveFilters({
  appliedQuery,
  categories,
  brands,
  lockCategory = false,
  lockBrand = false,
  onRemoveFilter,
  onResetAll,
}: ActiveFiltersProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const chips: ActiveFilterChip[] = [];

  if (!lockCategory && appliedQuery.categorySlug) {
    const cat = categories.find((c) => c.slug === appliedQuery.categorySlug);
    chips.push({
      key: "category",
      label: cat
        ? getLocalizedText(cat.name, locale)
        : appliedQuery.categorySlug,
    });
  }

  if (appliedQuery.subcategorySlug) {
    let subLabel = appliedQuery.subcategorySlug;
    for (const c of categories) {
      const sub = c.subcategories?.find(
        (s) => s.slug === appliedQuery.subcategorySlug,
      );
      if (sub) {
        subLabel = getLocalizedText(sub.name, locale);
        break;
      }
    }
    chips.push({ key: "subcategory", label: subLabel });
  }

  if (!lockBrand && appliedQuery.brandSlug) {
    const brand = brands.find((b) => b.slug === appliedQuery.brandSlug);
    chips.push({
      key: "brand",
      label: brand ? brand.name : appliedQuery.brandSlug,
    });
  }

  if (
    typeof appliedQuery.minPricePaise === "number" &&
    appliedQuery.minPricePaise > 0
  ) {
    chips.push({
      key: "minPrice",
      label: `≥ ₹${Math.round(appliedQuery.minPricePaise / 100)}`,
    });
  }

  if (typeof appliedQuery.maxPricePaise === "number") {
    chips.push({
      key: "maxPrice",
      label: `≤ ₹${Math.round(appliedQuery.maxPricePaise / 100)}`,
    });
  }

  if (appliedQuery.inStockOnly) {
    chips.push({ key: "inStock", label: dict.catalog.inStockOnlyLabel });
  }

  if (appliedQuery.discountedOnly) {
    chips.push({ key: "discounted", label: dict.catalog.discountedOnlyLabel });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemoveFilter(chip.key)}
          aria-label={`${dict.catalog.removeFilterPrefix}: ${chip.label}`}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--okmart-primary)] bg-[var(--okmart-accent)] px-3 py-1 text-xs font-medium text-[var(--okmart-accent-fg)] transition-opacity hover:opacity-85"
        >
          <span>{chip.label}</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onResetAll}
        className="inline-flex min-h-9 cursor-pointer items-center rounded px-2 text-xs font-semibold text-[var(--okmart-primary)] hover:underline"
      >
        {dict.catalog.resetFilters}
      </button>
    </div>
  );
}
