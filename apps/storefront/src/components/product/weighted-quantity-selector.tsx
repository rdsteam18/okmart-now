"use client";

import { Minus, Plus, Scale, cn } from "@okmart/ui";
import {
  calculateWeightedEstimatedPricePaise,
  formatInrFromPaise,
  formatWeightLabel,
} from "@/lib/catalog/format";
import type { WeightedProductConfig } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface WeightedQuantitySelectorProps {
  config: WeightedProductConfig;
  basePricePaise: number;
  requestedGrams: number;
  disabled?: boolean;
  onChangeGrams: (nextGrams: number) => void;
}

export function WeightedQuantitySelector({
  config,
  basePricePaise,
  requestedGrams,
  disabled = false,
  onChangeGrams,
}: WeightedQuantitySelectorProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const estimatedPaise = calculateWeightedEstimatedPricePaise(
    basePricePaise,
    config.unitGrams,
    requestedGrams,
  );

  const presets = [
    config.minGrams,
    config.unitGrams,
    config.unitGrams * 2,
  ].filter(
    (v, idx, arr) =>
      v >= config.minGrams && v <= config.maxGrams && arr.indexOf(v) === idx,
  );

  const canDecrease =
    !disabled && requestedGrams - config.stepGrams >= config.minGrams;
  const canIncrease =
    !disabled && requestedGrams + config.stepGrams <= config.maxGrams;

  return (
    <div className="space-y-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--okmart-fg)]">
          <Scale
            className="h-4 w-4 text-[var(--okmart-primary)]"
            aria-hidden="true"
          />
          <span>{dict.productDetail.weightedHeading}</span>
        </span>
        <span className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
          {dict.productDetail.weightedBaseRate}:{" "}
          {formatInrFromPaise(basePricePaise)} / {config.unitLabel}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={dict.productDetail.weightedHeading}
          className="inline-flex min-h-11 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)]"
        >
          <button
            type="button"
            disabled={!canDecrease}
            onClick={() => onChangeGrams(requestedGrams - config.stepGrams)}
            aria-label={dict.productDetail.weightedDecrease}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-[var(--okmart-radius)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-20 px-3 text-center text-sm font-bold text-[var(--okmart-fg)] tabular-nums"
          >
            {formatWeightLabel(requestedGrams)}
          </span>
          <button
            type="button"
            disabled={!canIncrease}
            onClick={() => onChangeGrams(requestedGrams + config.stepGrams)}
            aria-label={dict.productDetail.weightedIncrease}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-[var(--okmart-radius)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {estimatedPaise !== null ? (
          <div className="text-right">
            <p className="text-[11px] text-[var(--okmart-muted-fg)]">
              {dict.productDetail.weightedEstimatedTotal}
            </p>
            <p className="text-base font-bold text-[var(--okmart-primary)] tabular-nums">
              {formatInrFromPaise(estimatedPaise)}
            </p>
          </div>
        ) : null}
      </div>

      {presets.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((grams) => {
            const active = grams === requestedGrams;
            return (
              <button
                key={grams}
                type="button"
                disabled={disabled}
                onClick={() => onChangeGrams(grams)}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 text-xs font-medium tabular-nums transition-colors disabled:opacity-50",
                  active
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] font-semibold text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
                )}
              >
                {formatWeightLabel(grams)}
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="text-[11px] leading-relaxed text-[var(--okmart-muted-fg)]">
        {dict.productDetail.weightedDisclaimer}
      </p>
    </div>
  );
}
