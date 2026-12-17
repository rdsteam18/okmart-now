"use client";

import Link from "next/link";
import {
  AlertCircle,
  Badge,
  Button,
  CheckCircle2,
  Clock,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  RefreshCw,
  ShoppingCart,
  Truck,
  X,
} from "@okmart/ui";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import type {
  BuyAgainSummary,
  OrderStatus,
  PaymentStatus,
} from "@/lib/orders/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  const label = dict.orders.statusLabels[status];
  const isPositive = status === "delivered";
  const isNegative = status === "cancelled" || status === "rejected";

  return (
    <Badge
      variant={isPositive ? "default" : isNegative ? "outline" : "secondary"}
    >
      {isPositive ? (
        <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
      ) : isNegative ? (
        <X
          className="mr-1 h-3 w-3 text-[var(--okmart-error)]"
          aria-hidden="true"
        />
      ) : (
        <Truck className="mr-1 h-3 w-3" aria-hidden="true" />
      )}
      <span>{label}</span>
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  const label = dict.orders.paymentStatusLabels[status];
  const isPaid = status === "paid" || status === "authorized";
  const isAlert =
    status === "failed" ||
    status === "cancelled" ||
    status === "verification_required";

  return (
    <Badge variant={isPaid ? "default" : "outline"}>
      {isPaid ? (
        <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
      ) : isAlert ? (
        <AlertCircle
          className="mr-1 h-3 w-3 text-[var(--okmart-warning)]"
          aria-hidden="true"
        />
      ) : (
        <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
      )}
      <span>{label}</span>
    </Badge>
  );
}

interface BuyAgainDialogProps {
  summary: BuyAgainSummary | null;
  onClose: () => void;
}

export function BuyAgainDialog({ summary, onClose }: BuyAgainDialogProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <Dialog
      open={summary !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw
              className="h-4 w-4 text-[var(--okmart-primary)]"
              aria-hidden="true"
            />
            <span>{dict.orders.buyAgainSummaryTitle}</span>
          </DialogTitle>
          <DialogDescription>
            {summary ? summary.orderReference : ""}
          </DialogDescription>
        </DialogHeader>

        {summary ? (
          <ul className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
            {summary.outcomes.map((out, index) => (
              <li
                key={`${out.productId}:${out.variantId}:${index}`}
                className="flex flex-col gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--okmart-fg)]">
                    {getLocalizedText(out.name, locale)}
                  </span>
                  <span className="tabular-nums font-semibold">
                    {typeof out.currentPricePaise === "number"
                      ? formatInrFromPaise(out.currentPricePaise)
                      : formatInrFromPaise(out.historicalPricePaise)}
                  </span>
                </div>

                <p className="text-[var(--okmart-muted-fg)]">
                  {out.status === "added"
                    ? `${dict.orders.buyAgainAddedLabel} (×${out.addedQty})`
                    : out.status === "price_changed"
                      ? `${dict.orders.buyAgainPriceChangedLabel} (${formatInrFromPaise(out.historicalPricePaise)} → ${formatInrFromPaise(out.currentPricePaise ?? out.historicalPricePaise)})`
                      : out.status === "discontinued_variant"
                        ? dict.orders.buyAgainDiscontinuedLabel
                        : out.status === "quantity_adjusted"
                          ? `${dict.orders.buyAgainAddedLabel} (×${out.addedQty})`
                          : dict.orders.buyAgainUnavailableLabel}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="min-h-11"
          >
            {dict.account.cancelButton}
          </Button>
          <Button asChild variant="primary" className="min-h-11">
            <Link href="/cart" onClick={onClose}>
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {dict.orders.buyAgainViewCartButton}
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
