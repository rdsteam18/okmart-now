"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Brand } from "@/lib/catalog/types";
import type { HomepageSectionConfig } from "@/lib/homepage/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

function BrandTile({ brand }: { brand: Brand }) {
  const initialSrc = sanitizeImageSrc(brand.logo?.src, FALLBACK_PRODUCT_IMAGE);
  const [imgSrc, setImgSrc] = React.useState(initialSrc);

  return (
    <Link
      href={`/brand/${brand.slug}`}
      className="group flex flex-col items-center gap-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3 text-center shadow-[var(--okmart-shadow-sm)] transition-colors hover:border-[var(--okmart-primary)]"
    >
      <div className="aspect-[12/7] w-full overflow-hidden rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-muted)]">
        <Image
          src={imgSrc}
          alt={brand.logo?.alt.en ?? brand.name}
          width={brand.logo?.width ?? 240}
          height={brand.logo?.height ?? 140}
          sizes="(max-width: 640px) 44vw, 180px"
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
              setImgSrc(FALLBACK_PRODUCT_IMAGE);
            }
          }}
          className="h-full w-full object-cover transition-transform duration-[var(--okmart-duration-normal)] group-hover:scale-105"
        />
      </div>
      <span className="text-xs font-semibold text-[var(--okmart-fg)]">
        {brand.name}
      </span>
    </Link>
  );
}

interface BrandCollectionProps {
  section: HomepageSectionConfig;
  brands: Brand[];
}

export function BrandCollection({ section, brands }: BrandCollectionProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const visibleBrands = brands.slice(0, section.itemLimit);
  if (visibleBrands.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={`heading-${section.id}`} className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id={`heading-${section.id}`}
            className="text-lg font-bold tracking-tight text-[var(--okmart-fg)] sm:text-xl"
          >
            {getLocalizedText(section.title, locale)}
          </h2>
          {section.subtitle ? (
            <p className="text-xs text-[var(--okmart-muted-fg)] sm:text-sm">
              {getLocalizedText(section.subtitle, locale)}
            </p>
          ) : null}
        </div>
        {section.viewAllHref ? (
          <Link
            href={section.viewAllHref}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-semibold text-[var(--okmart-primary)] hover:underline sm:min-h-8 sm:text-sm"
          >
            <span>{dict.home.viewAll}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {visibleBrands.map((brand) => (
          <BrandTile key={brand.slug} brand={brand} />
        ))}
      </div>

      <p className="text-xs text-[var(--okmart-muted-fg)]">
        {dict.home.brandDisclaimer}
      </p>
    </section>
  );
}
