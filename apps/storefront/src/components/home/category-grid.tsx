"use client";

import Link from "next/link";
import { ArrowRight } from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type { Category } from "@/lib/catalog/types";
import type { HomepageSectionConfig } from "@/lib/homepage/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CategoryCard } from "./category-card";

interface CategoryGridProps {
  section: HomepageSectionConfig;
  categories: Category[];
}

export function CategoryGrid({ section, categories }: CategoryGridProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const visibleCategories = categories.slice(0, section.itemLimit);
  if (visibleCategories.length === 0) {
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

      <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-6 sm:gap-3 lg:grid-cols-8 xl:grid-cols-12">
        {visibleCategories.map((category) => (
          <CategoryCard key={category.slug} category={category} />
        ))}
      </div>
    </section>
  );
}
