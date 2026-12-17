"use client";

import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import type { BillSummary, CheckoutMerchantConfig } from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface BillSummaryCardProps {
  bill: BillSummary;
  config: CheckoutMerchantConfig;
}

export function BillSummaryCard({ bill, config }: BillSummaryCardProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <section
      aria-label={dict.cartFull.billSummaryHeading}
      className="space-y-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
    >
      <h2 className="text-base font-bold text-[var(--okmart-fg)]">
        {dict.cartFull.billSummaryHeading}
      </h2>

      <dl className="space-y-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--okmart-muted-fg)]">
            {dict.cartFull.itemsSubtotalLabel}
          </dt>
          <dd className="font-semibold text-[var(--okmart-fg)] tabular-nums">
            {formatInrFromPaise(bill.subtotalPaise)}
          </dd>
        </div>

        {bill.mrpSavingsPaise > 0 ? (
          <div className="flex items-center justify-between gap-2 text-xs">
            <dt className="text-[var(--okmart-muted-fg)]">
              {dict.cartFull.mrpSavingsLabel}
            </dt>
            <dd className="font-semibold text-[var(--okmart-primary)] tabular-nums">
              {formatInrFromPaise(bill.mrpSavingsPaise)}
            </dd>
          </div>
        ) : null}

        {bill.couponDiscountPaise > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--okmart-primary)]">
              {dict.cartFull.couponDiscountLabel}
            </dt>
            <dd className="font-semibold text-[var(--okmart-primary)] tabular-nums">
              −{formatInrFromPaise(bill.couponDiscountPaise)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--okmart-muted-fg)]">
            {dict.cartFull.deliveryFeeLabel}
          </dt>
          <dd className="font-medium text-[var(--okmart-fg)] tabular-nums">
            {bill.deliveryFeePaise === 0
              ? dict.cartFull.freeLabel
              : formatInrFromPaise(bill.deliveryFeePaise)}
          </dd>
        </div>

        {bill.smallCartFeePaise > 0 ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--okmart-muted-fg)]">
              {dict.cartFull.smallCartFeeLabel}
            </dt>
            <dd className="font-medium text-[var(--okmart-fg)] tabular-nums">
              {formatInrFromPaise(bill.smallCartFeePaise)}
            </dd>
          </div>
        ) : null}

        {bill.additionalFeePaise > 0 && config.additionalFee ? (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--okmart-muted-fg)]">
              {getLocalizedText(config.additionalFee.label, locale)}
            </dt>
            <dd className="font-medium text-[var(--okmart-fg)] tabular-nums">
              {formatInrFromPaise(bill.additionalFeePaise)}
            </dd>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2 border-t border-[var(--okmart-border)] pt-2.5 text-base font-bold text-[var(--okmart-fg)]">
          <dt>{dict.cartFull.estimatedTotalLabel}</dt>
          <dd aria-live="polite" className="tabular-nums">
            {formatInrFromPaise(bill.estimatedPayablePaise)}
          </dd>
        </div>
      </dl>

      <div className="space-y-1 border-t border-[var(--okmart-border)] pt-2.5 text-[11px] leading-relaxed text-[var(--okmart-muted-fg)]">
        <p>{dict.cartFull.taxNote}</p>
        <p>{dict.cartFull.quoteDisclaimer}</p>
      </div>
    </section>
  );
}
