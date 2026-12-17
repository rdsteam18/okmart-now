"use client";

import Image from "next/image";
import { Clock, Search, Tag, Trash2, cn } from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatInrFromPaise,
  getActiveVariant,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Brand, Category, Product } from "@/lib/catalog/types";
import type { PopularSearchPreset } from "@/lib/data/demo-catalog";
import type {
  StorefrontDictionary,
  StorefrontLocale,
} from "@/lib/i18n/dictionary";

export interface SearchSuggestionOption {
  id: string;
  href: string;
  label: string;
  kind: "recent" | "popular" | "category" | "brand" | "product" | "search_all";
  queryText?: string;
}

interface SearchSuggestionsProps {
  idPrefix: string;
  listboxId: string;
  locale: StorefrontLocale;
  dict: StorefrontDictionary;
  trimmedQuery: string;
  loading: boolean;
  activeOptionId?: string;
  recentSearches: string[];
  popularSearches: PopularSearchPreset[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
  onSelectOption: (option: SearchSuggestionOption) => void;
  onClearRecent: () => void;
}

export function buildFlattenedSearchOptions(params: {
  idPrefix: string;
  locale: StorefrontLocale;
  dict: StorefrontDictionary;
  trimmedQuery: string;
  recentSearches: string[];
  popularSearches: PopularSearchPreset[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
}): SearchSuggestionOption[] {
  const { idPrefix, locale, dict, trimmedQuery } = params;
  const options: SearchSuggestionOption[] = [];

  if (!trimmedQuery) {
    params.recentSearches.forEach((term, idx) => {
      options.push({
        id: `${idPrefix}-opt-recent-${idx}`,
        href: `/search?q=${encodeURIComponent(term)}`,
        label: term,
        kind: "recent",
        queryText: term,
      });
    });
    params.popularSearches.forEach((preset, idx) => {
      const label = getLocalizedText(preset.label, locale, preset.query);
      options.push({
        id: `${idPrefix}-opt-popular-${idx}`,
        href: `/search?q=${encodeURIComponent(preset.query)}`,
        label,
        kind: "popular",
        queryText: preset.query,
      });
    });
    return options;
  }

  params.categories.forEach((cat) => {
    options.push({
      id: `${idPrefix}-opt-cat-${cat.slug}`,
      href: `/category/${cat.slug}`,
      label: getLocalizedText(cat.name, locale),
      kind: "category",
    });
  });

  params.brands.forEach((brand) => {
    options.push({
      id: `${idPrefix}-opt-brand-${brand.slug}`,
      href: `/brand/${brand.slug}`,
      label: brand.name,
      kind: "brand",
    });
  });

  params.products.forEach((prod) => {
    options.push({
      id: `${idPrefix}-opt-prod-${prod.id}`,
      href: `/product/${prod.slug}`,
      label: getLocalizedText(prod.name, locale),
      kind: "product",
    });
  });

  options.push({
    id: `${idPrefix}-opt-search-all`,
    href: `/search?q=${encodeURIComponent(trimmedQuery)}`,
    label: `${dict.searchPanel.searchAllFor} "${trimmedQuery}"`,
    kind: "search_all",
    queryText: trimmedQuery,
  });

  return options;
}

export function SearchSuggestions({
  idPrefix,
  listboxId,
  locale,
  dict,
  trimmedQuery,
  loading,
  activeOptionId,
  recentSearches,
  popularSearches,
  categories,
  brands,
  products,
  onSelectOption,
  onClearRecent,
}: SearchSuggestionsProps) {
  const options = buildFlattenedSearchOptions({
    idPrefix,
    locale,
    dict,
    trimmedQuery,
    recentSearches,
    popularSearches,
    categories,
    brands,
    products,
  });

  const optionById = new Map(options.map((o) => [o.id, o]));
  const hasMatches =
    categories.length > 0 || brands.length > 0 || products.length > 0;

  return (
    <div
      id={listboxId}
      role="listbox"
      aria-label={dict.searchPanel.suggestionsListLabel}
      className="absolute left-0 right-0 top-[calc(100%+6px)] z-[var(--okmart-z-dropdown)] max-h-[min(70vh,28rem)] overflow-y-auto rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-2 shadow-[var(--okmart-shadow-lg)]"
    >
      {!trimmedQuery ? (
        <div className="space-y-3">
          {recentSearches.length > 0 ? (
            <div>
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                  {dict.searchPanel.recentSearchesHeading}
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onClearRecent}
                  className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded px-1.5 text-[11px] font-medium text-[var(--okmart-muted-fg)] hover:bg-[var(--okmart-muted)] hover:text-[var(--okmart-fg)]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>{dict.searchPanel.clearRecentSearches}</span>
                </button>
              </div>
              <div className="space-y-0.5">
                {recentSearches.map((term, idx) => {
                  const id = `${idPrefix}-opt-recent-${idx}`;
                  const opt = optionById.get(id);
                  if (!opt) return null;
                  const active = activeOptionId === id;
                  return (
                    <button
                      key={id}
                      id={id}
                      role="option"
                      type="button"
                      aria-selected={active}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelectOption(opt)}
                      className={cn(
                        "flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[var(--okmart-radius-sm)] px-2.5 py-1.5 text-left text-sm transition-colors",
                        active
                          ? "bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                          : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                      )}
                    >
                      <Clock
                        className="h-4 w-4 shrink-0 text-[var(--okmart-muted-fg)]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{term}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.searchPanel.popularSearchesHeading}
              </span>
              <span className="text-[10px] text-[var(--okmart-muted-fg)]">
                {dict.searchPanel.popularPresetNote}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 px-2 pb-1">
              {popularSearches.map((preset, idx) => {
                const id = `${idPrefix}-opt-popular-${idx}`;
                const opt = optionById.get(id);
                if (!opt) return null;
                const active = activeOptionId === id;
                return (
                  <button
                    key={id}
                    id={id}
                    role="option"
                    type="button"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectOption(opt)}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--okmart-border)] px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
                    )}
                  >
                    <Search className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {loading ? (
            <p className="px-2.5 py-2 text-xs text-[var(--okmart-muted-fg)]">
              {dict.catalog.loadingMore}
            </p>
          ) : !hasMatches ? (
            <p className="px-2.5 py-2 text-xs text-[var(--okmart-muted-fg)]">
              {dict.searchPanel.noSuggestions}
            </p>
          ) : null}

          {categories.length > 0 ? (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.searchPanel.categoriesHeading}
              </p>
              {categories.map((cat) => {
                const id = `${idPrefix}-opt-cat-${cat.slug}`;
                const opt = optionById.get(id);
                if (!opt) return null;
                const active = activeOptionId === id;
                return (
                  <button
                    key={id}
                    id={id}
                    role="option"
                    type="button"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectOption(opt)}
                    className={cn(
                      "flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-[var(--okmart-radius-sm)] px-2.5 py-1.5 text-left text-sm transition-colors",
                      active
                        ? "bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                    )}
                  >
                    <Tag
                      className="h-4 w-4 shrink-0 text-[var(--okmart-primary)]"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {brands.length > 0 ? (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.searchPanel.brandsHeading}
              </p>
              {brands.map((brand) => {
                const id = `${idPrefix}-opt-brand-${brand.slug}`;
                const opt = optionById.get(id);
                if (!opt) return null;
                const active = activeOptionId === id;
                return (
                  <button
                    key={id}
                    id={id}
                    role="option"
                    type="button"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectOption(opt)}
                    className={cn(
                      "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--okmart-radius-sm)] px-2.5 py-1.5 text-left text-sm transition-colors",
                      active
                        ? "bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                    )}
                  >
                    <span className="truncate font-medium">{brand.name}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {products.length > 0 ? (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
                {dict.searchPanel.productsHeading}
              </p>
              {products.map((prod) => {
                const id = `${idPrefix}-opt-prod-${prod.id}`;
                const opt = optionById.get(id);
                if (!opt) return null;
                const active = activeOptionId === id;
                const variant = getActiveVariant(prod);
                const imgSrc = sanitizeImageSrc(
                  prod.image.src,
                  FALLBACK_PRODUCT_IMAGE,
                );
                return (
                  <button
                    key={id}
                    id={id}
                    role="option"
                    type="button"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onSelectOption(opt)}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[var(--okmart-radius-sm)] px-2.5 py-1.5 text-left text-sm transition-colors",
                      active
                        ? "bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Image
                        src={imgSrc}
                        alt=""
                        width={32}
                        height={32}
                        className="h-8 w-8 shrink-0 rounded bg-[var(--okmart-muted)] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{opt.label}</p>
                        <p className="truncate text-xs text-[var(--okmart-muted-fg)]">
                          {prod.brandName}
                          {variant ? ` · ${variant.unitText}` : ""}
                        </p>
                      </div>
                    </div>
                    {variant ? (
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--okmart-fg)]">
                        {formatInrFromPaise(variant.pricing.sellingPricePaise)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {(() => {
            const id = `${idPrefix}-opt-search-all`;
            const opt = optionById.get(id);
            if (!opt) return null;
            const active = activeOptionId === id;
            return (
              <button
                id={id}
                role="option"
                type="button"
                aria-selected={active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelectOption(opt)}
                className={cn(
                  "flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-[var(--okmart-radius-sm)] border-t border-[var(--okmart-border)] px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                  active
                    ? "bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "text-[var(--okmart-primary)] hover:bg-[var(--okmart-muted)]",
                )}
              >
                <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })()}
        </div>
      )}
    </div>
  );
}
