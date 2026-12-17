"use client";

import Link from "next/link";
import { Button, ChevronLeft, ChevronRight, Spinner, cn } from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  displayedCount: number;
  hasMore: boolean;
  isLoading: boolean;
  buildPageHref: (page: number, cumulative?: boolean) => string;
  onLoadMore: () => void;
}

export function CatalogPagination({
  currentPage,
  totalPages,
  totalCount,
  displayedCount,
  hasMore,
  isLoading,
  buildPageHref,
  onLoadMore,
}: CatalogPaginationProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (totalCount === 0) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex flex-col items-center gap-4 border-t border-[var(--okmart-border)] pt-5">
      <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
        {dict.catalog.showingRangePrefix} {displayedCount} {dict.catalog.ofWord}{" "}
        {totalCount}{" "}
        {totalCount === 1
          ? dict.catalog.productsCountSingular
          : dict.catalog.productsCountPlural}
      </p>

      {hasMore ? (
        <Button
          type="button"
          variant="secondary"
          disabled={isLoading}
          onClick={onLoadMore}
          className="min-w-48"
        >
          {isLoading ? (
            <>
              <Spinner size="sm" className="mr-2" />
              <span>{dict.catalog.loadingMore}</span>
            </>
          ) : (
            <span>{dict.catalog.loadMore}</span>
          )}
        </Button>
      ) : (
        <p className="text-xs font-medium text-[var(--okmart-muted-fg)]">
          {dict.catalog.endOfResults}
        </p>
      )}

      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {currentPage > 1 ? (
            <Link
              href={buildPageHref(currentPage - 1, false)}
              className="inline-flex min-h-11 items-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3 text-xs font-semibold text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] sm:min-h-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{dict.catalog.previousPage}</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-11 items-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] px-3 text-xs font-semibold text-[var(--okmart-muted-fg)] opacity-50 sm:min-h-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{dict.catalog.previousPage}</span>
            </span>
          )}

          {pages.map((p) => {
            const isCurrent = p === currentPage;
            return (
              <Link
                key={p}
                href={buildPageHref(p, false)}
                aria-label={`${dict.catalog.pageLabel} ${p}`}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--okmart-radius)] border px-3 text-xs font-semibold tabular-nums transition-colors sm:min-h-9 sm:min-w-9",
                  isCurrent
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                )}
              >
                {p}
              </Link>
            );
          })}

          {currentPage < totalPages ? (
            <Link
              href={buildPageHref(currentPage + 1, false)}
              className="inline-flex min-h-11 items-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3 text-xs font-semibold text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] sm:min-h-9"
            >
              <span>{dict.catalog.nextPage}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-11 items-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] px-3 text-xs font-semibold text-[var(--okmart-muted-fg)] opacity-50 sm:min-h-9"
            >
              <span>{dict.catalog.nextPage}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
