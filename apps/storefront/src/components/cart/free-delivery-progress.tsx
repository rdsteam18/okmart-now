"use client";

import { Truck } from "@okmart/ui";
import { formatInrFromPaise } from "@/lib/catalog/format";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface FreeDeliveryProgressProps {
  thresholdPaise?: number;
  subtotalPaise: number;
}

export function FreeDeliveryProgress({
  thresholdPaise,
  subtotalPaise,
}: FreeDeliveryProgressProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (typeof thresholdPaise !== "number" || thresholdPaise <= 0) {
    return null;
  }

  const remaining = Math.max(0, thresholdPaise - subtotalPaise);
  const pct = Math.min(100, Math.round((subtotalPaise / thresholdPaise) * 100));

  return (
    <div className="space-y-1.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3">
      <div className="flex items-center gap-2 text-xs font-medium text-[var(--okmart-fg)]">
        <Truck
          className="h-4 w-4 shrink-0 text-[var(--okmart-primary)]"
          aria-hidden="true"
        />
        {remaining > 0 ? (
          <span>
            {dict.cartFull.freeDeliveryRemainingPrefix}{" "}
            <strong className="tabular-nums">
              {formatInrFromPaise(remaining)}
            </strong>{" "}
            ({formatInrFromPaise(thresholdPaise)})
          </span>
        ) : (
          <span className="font-semibold text-[var(--okmart-primary)]">
            {dict.cartFull.freeDeliveryUnlocked}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={dict.cartFull.deliveryFeeLabel}
        className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--okmart-muted)]"
      >
        <div
          className="h-full rounded-full bg-[var(--okmart-primary)] transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
