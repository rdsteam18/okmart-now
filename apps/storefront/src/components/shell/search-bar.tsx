"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Input, Search, X, cn } from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export interface SearchBarProps {
  idPrefix: string;
  initialQuery?: string;
  className?: string;
  /** Reserved hook for future debounced suggestions in B3.3. */
  onQueryChange?: (query: string) => void;
}

export function SearchBar({
  idPrefix,
  initialQuery = "",
  className,
  onQueryChange,
}: SearchBarProps) {
  const router = useRouter();
  const language = useStorefrontStore((s) => s.language);
  const dict = getStorefrontDictionary(language);

  const [query, setQuery] = React.useState(initialQuery);
  const [emptyNotice, setEmptyNotice] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const inputId = `${idPrefix}-search-input`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setQuery(next);
    if (emptyNotice && next.trim().length > 0) {
      setEmptyNotice(false);
    }
    onQueryChange?.(next);
  };

  const handleClear = () => {
    setQuery("");
    setEmptyNotice(false);
    onQueryChange?.("");
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setEmptyNotice(true);
      inputRef.current?.focus();
      return;
    }
    setEmptyNotice(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className={cn("min-w-0 w-full", className)}>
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
          value={query}
          onChange={handleChange}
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
