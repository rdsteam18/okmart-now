"use client";

import Link from "next/link";
import { CategoryCard } from "@/components/home/category-card";
import { getLocalizedText } from "@/lib/catalog/format";
import type { Category } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CatalogEmptyState } from "./catalog-empty-state";

interface CategoryDirectoryViewProps {
  categories: Category[];
  isDemoMode: boolean;
}

export function CategoryDirectoryView({
  categories,
  isDemoMode,
}: CategoryDirectoryViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (!isDemoMode || categories.length === 0) {
    return (
      <CatalogEmptyState
        title={dict.home.unconfiguredTitle}
        description={dict.home.unconfiguredDescription}
        actionLabel={dict.placeholder.backHome}
        actionHref="/"
      />
    );
  }

  return (
    <div className="space-y-8">
      <section aria-label={dict.catalog.categoriesTitle}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat) => (
            <CategoryCard key={cat.slug} category={cat} />
          ))}
        </div>
      </section>

      <section
        aria-label={dict.catalog.subcategoriesHeading}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {categories.map((cat) => {
          const catTitle = getLocalizedText(cat.name, locale);
          const catDesc = getLocalizedText(cat.description, locale);
          const subs = [...(cat.subcategories ?? [])].sort(
            (a, b) => a.order - b.order,
          );
          return (
            <article
              key={cat.slug}
              className="flex flex-col justify-between gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
            >
              <div className="space-y-1.5">
                <h2 className="text-base font-bold text-[var(--okmart-fg)]">
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-[var(--okmart-primary)] hover:underline"
                  >
                    {catTitle}
                  </Link>
                </h2>
                {catDesc ? (
                  <p className="text-xs leading-relaxed text-[var(--okmart-muted-fg)]">
                    {catDesc}
                  </p>
                ) : null}
              </div>

              {subs.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5 pt-1">
                  {subs.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/category/${cat.slug}?sub=${encodeURIComponent(sub.slug)}`}
                        className="inline-flex min-h-9 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-bg)] px-3 text-xs font-medium text-[var(--okmart-fg)] transition-colors hover:border-[var(--okmart-primary)] hover:text-[var(--okmart-primary)]"
                      >
                        {getLocalizedText(sub.name, locale)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          );
        })}
      </section>
    </div>
  );
}
