"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@okmart/ui";
import { getLocalizedText, sanitizeImageSrc } from "@/lib/catalog/format";
import type { Category } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CategorySidebarProps {
  category: Category;
  allCategories: Category[];
  activeSubcategorySlug?: string;
}

export function CategorySidebar({
  category,
  allCategories,
  activeSubcategorySlug,
}: CategorySidebarProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const subcategories = [...(category.subcategories ?? [])].sort(
    (a, b) => a.order - b.order,
  );

  return (
    <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3 shadow-[var(--okmart-shadow-sm)]">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
        {dict.catalog.subcategoriesHeading}
      </p>

      <nav aria-label={dict.catalog.subcategoriesHeading}>
        <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-x-visible lg:pb-0">
          <li className="shrink-0 lg:shrink">
            <Link
              href={`/category/${category.slug}`}
              aria-current={!activeSubcategorySlug ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 whitespace-nowrap rounded-[var(--okmart-radius-sm)] border px-3 py-2 text-xs font-semibold transition-colors lg:whitespace-normal",
                !activeSubcategorySlug
                  ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                  : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
              )}
            >
              <span>{dict.catalog.allSubcategories}</span>
            </Link>
          </li>

          {subcategories.map((sub) => {
            const isActive = activeSubcategorySlug === sub.slug;
            const subLabel = getLocalizedText(sub.name, locale);
            return (
              <li key={sub.slug} className="shrink-0 lg:shrink">
                <Link
                  href={`/category/${category.slug}?sub=${encodeURIComponent(sub.slug)}`}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-2 whitespace-nowrap rounded-[var(--okmart-radius-sm)] border px-3 py-2 text-xs font-medium transition-colors lg:whitespace-normal",
                    isActive
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] font-semibold text-[var(--okmart-accent-fg)]"
                      : "border-transparent bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:border-[var(--okmart-border)] hover:bg-[var(--okmart-muted)]",
                  )}
                >
                  <span>{subLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4 hidden border-t border-[var(--okmart-border)] pt-3 lg:block">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
          {dict.nav.categories}
        </p>
        <ul className="max-h-56 space-y-1 overflow-y-auto pr-1">
          {allCategories.map((cat) => {
            const isCurrentCat = cat.slug === category.slug;
            const catLabel = getLocalizedText(cat.name, locale);
            return (
              <li key={cat.slug}>
                <Link
                  href={`/category/${cat.slug}`}
                  className={cn(
                    "flex min-h-10 items-center gap-2 rounded-[var(--okmart-radius-sm)] px-2 py-1.5 text-xs transition-colors",
                    isCurrentCat
                      ? "bg-[var(--okmart-muted)] font-semibold text-[var(--okmart-primary)]"
                      : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                  )}
                >
                  <Image
                    src={sanitizeImageSrc(cat.image.src)}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 rounded object-cover"
                  />
                  <span className="truncate">{catLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
