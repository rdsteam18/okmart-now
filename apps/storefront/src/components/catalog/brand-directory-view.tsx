"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Input, Label, Search, X } from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import { scoreBrandMatch } from "@/lib/catalog/search";
import type { Brand } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CatalogEmptyState } from "./catalog-empty-state";

interface BrandDirectoryViewProps {
  brands: Brand[];
  productCountsByBrand: Record<string, number>;
  isDemoMode: boolean;
}

export function BrandDirectoryView({
  brands,
  productCountsByBrand,
  isDemoMode,
}: BrandDirectoryViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [filterText, setFilterText] = React.useState("");
  const [imgFallbacks, setImgFallbacks] = React.useState<
    Record<string, boolean>
  >({});

  if (!isDemoMode || brands.length === 0) {
    return (
      <CatalogEmptyState
        title={dict.home.unconfiguredTitle}
        description={dict.home.unconfiguredDescription}
        actionLabel={dict.placeholder.backHome}
        actionHref="/"
      />
    );
  }

  const trimmed = filterText.trim();
  const visibleBrands = trimmed
    ? brands.filter((b) => scoreBrandMatch(b, trimmed) > 0)
    : brands;

  return (
    <div className="space-y-5">
      <div className="max-w-md space-y-1.5">
        <Label htmlFor="brand-directory-search">
          {dict.catalog.brandSearchLabel}
        </Label>
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--okmart-muted-fg)]"
            aria-hidden="true"
          />
          <Input
            id="brand-directory-search"
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={dict.catalog.brandSearchPlaceholder}
            className="pl-9 pr-10 [&::-webkit-search-cancel-button]:hidden"
          />
          {filterText.length > 0 ? (
            <button
              type="button"
              onClick={() => setFilterText("")}
              aria-label={dict.search.clear}
              className="absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[var(--okmart-muted-fg)] hover:bg-[var(--okmart-muted)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {visibleBrands.length === 0 ? (
        <CatalogEmptyState
          title={dict.catalog.noBrandsMatch}
          description={dict.home.brandDisclaimer}
          actionLabel={dict.search.clear}
          onAction={() => setFilterText("")}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {visibleBrands.map((brand) => {
            const count = productCountsByBrand[brand.slug] ?? 0;
            const logoSrc =
              imgFallbacks[brand.slug] || !brand.logo?.src
                ? FALLBACK_PRODUCT_IMAGE
                : sanitizeImageSrc(brand.logo.src);

            return (
              <Link
                key={brand.slug}
                href={`/brand/${brand.slug}`}
                className="flex flex-col items-center gap-2.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 text-center shadow-[var(--okmart-shadow-sm)] transition-colors hover:border-[var(--okmart-primary)] hover:bg-[var(--okmart-muted)]/60"
              >
                <div className="flex h-16 w-full max-w-32 items-center justify-center overflow-hidden rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-bg)] p-1.5">
                  <Image
                    src={logoSrc}
                    alt={
                      brand.logo?.alt
                        ? getLocalizedText(brand.logo.alt, locale, brand.name)
                        : brand.name
                    }
                    width={160}
                    height={90}
                    onError={() =>
                      setImgFallbacks((prev) => ({
                        ...prev,
                        [brand.slug]: true,
                      }))
                    }
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--okmart-fg)]">
                    {brand.name}
                  </p>
                  <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
                    {count}{" "}
                    {count === 1
                      ? dict.catalog.productsCountSingular
                      : dict.catalog.productsCountPlural}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="text-xs text-[var(--okmart-muted-fg)]">
        {dict.home.brandDisclaimer}
      </p>
    </div>
  );
}
