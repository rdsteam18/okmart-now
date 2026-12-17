"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input, Search, X, cn } from "@okmart/ui";
import {
  SearchSuggestions,
  type SearchSuggestionOption,
  buildFlattenedSearchOptions,
} from "@/components/catalog/search-suggestions";
import { MAX_SEARCH_QUERY_LENGTH } from "@/lib/catalog/search";
import type { SearchSuggestionsResult } from "@/lib/catalog/types";
import { DEMO_POPULAR_SEARCHES } from "@/lib/data/demo-catalog";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export interface SearchBarProps {
  idPrefix: string;
  initialQuery?: string;
  className?: string;
  onQueryChange?: (query: string) => void;
}

const SUGGESTION_DEBOUNCE_MS = 250;

function SearchQuerySync({ onSync }: { onSync: (q: string) => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qParam = pathname === "/search" ? (searchParams.get("q") ?? "") : null;

  React.useEffect(() => {
    if (qParam !== null) {
      onSync(qParam);
    }
  }, [qParam, onSync]);

  return null;
}

export function SearchBar({
  idPrefix,
  initialQuery = "",
  className,
  onQueryChange,
}: SearchBarProps) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const recentSearches = useStorefrontStore((s) => s.recentSearches);
  const addRecentSearch = useStorefrontStore((s) => s.addRecentSearch);
  const clearRecentSearches = useStorefrontStore((s) => s.clearRecentSearches);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [query, setQuery] = React.useState(initialQuery);
  const [emptyNotice, setEmptyNotice] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [suggestions, setSuggestions] = React.useState<SearchSuggestionsResult>(
    {
      isDemoMode: true,
      query: "",
      products: [],
      categories: [],
      brands: [],
    },
  );

  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const requestSeqRef = React.useRef(0);

  const handleSyncQuery = React.useCallback((synced: string) => {
    setQuery(synced.slice(0, MAX_SEARCH_QUERY_LENGTH));
  }, []);

  const inputId = `${idPrefix}-search-input`;
  const listboxId = `${idPrefix}-search-suggestions`;
  const trimmedQuery = query.trim();

  // Dismiss dropdown on outside pointer down
  React.useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  // Debounced suggestion fetch with stale-response prevention
  React.useEffect(() => {
    const clean = query.slice(0, MAX_SEARCH_QUERY_LENGTH).trim();
    if (!isOpen || !clean) return;

    const requestId = ++requestSeqRef.current;
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/catalog/suggestions?q=${encodeURIComponent(clean)}&lang=${locale}`,
          { signal: controller.signal },
        );
        if (!res.ok) {
          throw new Error("Suggestion request failed");
        }
        const data = (await res.json()) as SearchSuggestionsResult;
        if (requestSeqRef.current !== requestId) return;
        setSuggestions(data);
      } catch {
        if (requestSeqRef.current !== requestId || controller.signal.aborted) {
          return;
        }
        setSuggestions({
          isDemoMode: false,
          query: clean,
          products: [],
          categories: [],
          brands: [],
        });
      } finally {
        if (requestSeqRef.current === requestId) {
          setLoading(false);
        }
      }
    }, SUGGESTION_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale, isOpen]);

  const popularPresets = React.useMemo(
    () => (suggestions.isDemoMode ? DEMO_POPULAR_SEARCHES : []),
    [suggestions.isDemoMode],
  );
  const flattenedOptions = React.useMemo(
    () =>
      buildFlattenedSearchOptions({
        idPrefix,
        locale,
        dict,
        trimmedQuery,
        recentSearches: hydrated ? recentSearches : [],
        popularSearches: popularPresets,
        categories: suggestions.categories,
        brands: suggestions.brands,
        products: suggestions.products,
      }),
    [
      idPrefix,
      locale,
      dict,
      trimmedQuery,
      hydrated,
      recentSearches,
      popularPresets,
      suggestions.categories,
      suggestions.brands,
      suggestions.products,
    ],
  );

  const activeOption =
    activeIndex >= 0 && activeIndex < flattenedOptions.length
      ? flattenedOptions[activeIndex]
      : undefined;

  const navigateToSearch = (rawTerm: string) => {
    const clean = rawTerm.slice(0, MAX_SEARCH_QUERY_LENGTH).trim();
    if (!clean) {
      setEmptyNotice(true);
      inputRef.current?.focus();
      return;
    }
    setEmptyNotice(false);
    setIsOpen(false);
    setActiveIndex(-1);
    addRecentSearch(clean);
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  const handleSelectOption = (option: SearchSuggestionOption) => {
    setIsOpen(false);
    setActiveIndex(-1);
    if (option.queryText) {
      setQuery(option.queryText);
      addRecentSearch(option.queryText);
    }
    router.push(option.href);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value.slice(0, MAX_SEARCH_QUERY_LENGTH);
    setQuery(next);
    setActiveIndex(-1);
    setIsOpen(true);
    if (next.trim().length === 0) {
      requestSeqRef.current += 1;
      setLoading(false);
      setSuggestions({
        isDemoMode: true,
        query: "",
        products: [],
        categories: [],
        brands: [],
      });
    } else if (emptyNotice) {
      setEmptyNotice(false);
    }
    onQueryChange?.(next);
  };

  const handleClear = () => {
    requestSeqRef.current += 1;
    setQuery("");
    setEmptyNotice(false);
    setLoading(false);
    setActiveIndex(-1);
    setSuggestions({
      isDemoMode: true,
      query: "",
      products: [],
      categories: [],
      brands: [],
    });
    onQueryChange?.("");
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isOpen && activeOption) {
      handleSelectOption(activeOption);
      return;
    }
    navigateToSearch(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (isOpen) {
        e.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }
      if (flattenedOptions.length > 0) {
        setActiveIndex((prev) =>
          prev < flattenedOptions.length - 1 ? prev + 1 : 0,
        );
      }
      return;
    }

    if (e.key === "ArrowUp") {
      if (!isOpen || flattenedOptions.length === 0) return;
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : flattenedOptions.length - 1,
      );
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative min-w-0 w-full", className)}
    >
      <React.Suspense fallback={null}>
        <SearchQuerySync onSync={handleSyncQuery} />
      </React.Suspense>
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative flex min-w-0 w-full items-center"
      >
        <label htmlFor={inputId} className="sr-only">
          {dict.search.label}
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--okmart-muted-fg)]"
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={
            isOpen && activeOption ? activeOption.id : undefined
          }
          value={query}
          maxLength={MAX_SEARCH_QUERY_LENGTH}
          onFocus={() => setIsOpen(true)}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={dict.search.placeholder}
          aria-invalid={emptyNotice ? true : undefined}
          className="min-w-0 pl-10 pr-24 [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label={dict.search.clear}
            className="absolute right-12 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] text-[var(--okmart-muted-fg)] hover:bg-[var(--okmart-muted)] hover:text-[var(--okmart-fg)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label={dict.search.submit}
          className="absolute right-1.5 inline-flex h-8 min-w-9 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] px-2.5 text-xs font-semibold text-[var(--okmart-primary-fg)] transition-opacity hover:opacity-90"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      {isOpen ? (
        <SearchSuggestions
          idPrefix={idPrefix}
          listboxId={listboxId}
          locale={locale}
          dict={dict}
          trimmedQuery={trimmedQuery}
          loading={loading}
          activeOptionId={activeOption?.id}
          recentSearches={hydrated ? recentSearches : []}
          popularSearches={popularPresets}
          categories={suggestions.categories}
          brands={suggestions.brands}
          products={suggestions.products}
          onSelectOption={handleSelectOption}
          onClearRecent={clearRecentSearches}
        />
      ) : null}

      {emptyNotice ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-1 text-xs text-[var(--okmart-muted-fg)]"
        >
          {dict.search.emptyHint}
        </p>
      ) : null}
    </div>
  );
}
