"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@okmart/ui";
import type { CatalogSortOption } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface SortControlProps {
  value: CatalogSortOption;
  showRelevance?: boolean;
  onChange: (value: CatalogSortOption) => void;
}

export function SortControl({
  value,
  showRelevance = false,
  onChange,
}: SortControlProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const options: CatalogSortOption[] = [
    ...(showRelevance ? (["relevance"] as const) : []),
    "merchandising",
    "price_asc",
    "price_desc",
    "discount_desc",
    "name_asc",
    "name_desc",
  ];

  return (
    <div className="flex items-center gap-2">
      <span
        id="catalog-sort-label"
        className="hidden text-xs font-medium text-[var(--okmart-muted-fg)] sm:inline"
      >
        {dict.catalog.sortLabel}:
      </span>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as CatalogSortOption)}
      >
        <SelectTrigger
          aria-labelledby="catalog-sort-label"
          aria-label={dict.catalog.sortLabel}
          className="h-11 w-full min-w-[165px] sm:h-10 sm:w-[195px]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {dict.catalog.sortOptions[opt]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
