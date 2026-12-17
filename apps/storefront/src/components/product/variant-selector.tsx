"use client";

import { Badge, cn } from "@okmart/ui";
import {
  formatInrFromPaise,
  getLocalizedText,
  isVariantAvailable,
} from "@/lib/catalog/format";
import type { ProductVariant } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (variants.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
        {dict.productDetail.selectPackSize}
      </p>
      <div
        role="group"
        aria-label={dict.productDetail.selectPackSize}
        className="flex flex-wrap gap-2"
      >
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          const available = isVariantAvailable(variant);
          const label = getLocalizedText(
            variant.label,
            locale,
            variant.unitText,
          );

          return (
            <button
              key={variant.id}
              type="button"
              disabled={!available}
              aria-pressed={isSelected}
              aria-label={`${label} — ${formatInrFromPaise(variant.pricing.sellingPricePaise)}${
                !available ? ` (${dict.productDetail.outOfStock})` : ""
              }`}
              onClick={() => onSelect(variant.id)}
              className={cn(
                "flex min-h-11 min-w-24 cursor-pointer flex-col items-start justify-center rounded-[var(--okmart-radius)] border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                isSelected
                  ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                  : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
              )}
            >
              <span className="text-xs font-bold">{label}</span>
              <span className="flex items-center gap-1.5 text-xs tabular-nums">
                <span>
                  {formatInrFromPaise(variant.pricing.sellingPricePaise)}
                </span>
                {!available ? (
                  <Badge variant="outline" className="px-1 py-0 text-[10px]">
                    {dict.productDetail.outOfStock}
                  </Badge>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
