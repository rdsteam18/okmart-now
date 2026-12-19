"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  EmptyState,
  ErrorState,
} from "@okmart/ui";
import { ProductCard } from "@/components/catalog/product-card";
import { getLocalizedText } from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import type { HomepageSectionConfig } from "@/lib/homepage/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { ProductCollectionSkeleton } from "./product-collection-skeleton";

interface ProductCollectionSectionProps {
  section: HomepageSectionConfig;
  products: Product[];
  isLoading?: boolean;
  errorMessage?: string;
}

export function ProductCollectionSection({
  section,
  products,
  isLoading = false,
  errorMessage,
}: ProductCollectionSectionProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const items = products.slice(0, section.itemLimit);

  const scrollRow = (direction: "prev" | "next") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const titleText = getLocalizedText(section.title, locale);

  return (
    <section aria-labelledby={`heading-${section.id}`} className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2
            id={`heading-${section.id}`}
            className="text-lg font-bold tracking-tight text-[var(--okmart-fg)] sm:text-xl"
          >
            {titleText}
          </h2>
          {section.subtitle ? (
            <p className="text-xs text-[var(--okmart-muted-fg)] sm:text-sm">
              {getLocalizedText(section.subtitle, locale)}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {section.layoutVariant === "horizontal" && items.length > 2 ? (
            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={() => scrollRow("prev")}
                aria-label={`${dict.home.scrollPrev}: ${titleText}`}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow("next")}
                aria-label={`${dict.home.scrollNext}: ${titleText}`}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          {section.viewAllHref ? (
            <Link
              href={section.viewAllHref}
              className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[var(--okmart-primary)] hover:underline sm:min-h-8 sm:text-sm"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <ProductCollectionSkeleton />
      ) : errorMessage ? (
        <ErrorState description={errorMessage} />
      ) : items.length === 0 ? (
        <EmptyState title={titleText} description={dict.home.emptyCollection} />
      ) : section.layoutVariant === "grid" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
        >
          {items.map((product) => (
            <div
              key={product.id}
              className="w-[46%] min-w-[140px] max-w-[182px] shrink-0 snap-start sm:w-[182px] lg:w-[16%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
