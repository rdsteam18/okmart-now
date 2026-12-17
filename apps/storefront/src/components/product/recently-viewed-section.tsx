"use client";

import { Button, Trash2 } from "@okmart/ui";
import { ProductGrid } from "@/components/catalog/product-grid";
import type { Product } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface RecentlyViewedSectionProps {
  currentProductId: string;
  allProductsById: Record<string, Product>;
  isDemoMode: boolean;
}

export function RecentlyViewedSection({
  currentProductId,
  allProductsById,
  isDemoMode,
}: RecentlyViewedSectionProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const recentlyViewedIds = useStorefrontStore((s) => s.recentlyViewedIds);
  const clearRecentlyViewed = useStorefrontStore((s) => s.clearRecentlyViewed);

  if (!hydrated || !isDemoMode) return null;

  const locale = language;
  const dict = getStorefrontDictionary(locale);

  const items = recentlyViewedIds
    .filter((id) => id !== currentProductId)
    .map((id) => allProductsById[id])
    .filter((p): p is Product => Boolean(p && p.visible !== false))
    .slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section
      aria-label={dict.productDetail.recentlyViewedHeading}
      className="space-y-4 border-t border-[var(--okmart-border)] pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[var(--okmart-fg)] sm:text-xl">
          {dict.productDetail.recentlyViewedHeading}
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearRecentlyViewed}
          className="text-xs text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-error)]"
        >
          <Trash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.productDetail.clearRecentlyViewed}</span>
        </Button>
      </div>
      <ProductGrid products={items} />
    </section>
  );
}
