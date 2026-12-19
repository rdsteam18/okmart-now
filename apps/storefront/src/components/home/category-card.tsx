"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FALLBACK_PRODUCT_IMAGE,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Category } from "@/lib/catalog/types";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";

  const label = getLocalizedText(category.name, locale);
  const [imgSrc, setImgSrc] = React.useState(
    sanitizeImageSrc(category.image.src),
  );

  return (
    <Link
      href={`/category/${category.slug}`}
      className="aisle flex min-w-0 flex-col items-center gap-2 text-center"
    >
      <div className="aspect-square w-full max-w-24 overflow-hidden rounded-2xl bg-[var(--okmart-muted)]">
        <Image
          src={imgSrc}
          alt={getLocalizedText(category.image.alt, locale, label)}
          width={category.image.width || 240}
          height={category.image.height || 240}
          sizes="(max-width: 640px) 26vw, 110px"
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
              setImgSrc(FALLBACK_PRODUCT_IMAGE);
            }
          }}
          className="h-full w-full object-cover transition-transform duration-[var(--okmart-duration-normal)] group-hover:scale-105"
        />
      </div>
      <span className="break-words text-[11px] sm:text-xs font-semibold leading-snug text-[var(--okmart-fg)]">
        {label}
      </span>
    </Link>
  );
}
