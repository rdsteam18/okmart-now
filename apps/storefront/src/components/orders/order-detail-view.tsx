"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  HelpCircle,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Truck,
} from "@okmart/ui";
import { AccountShell } from "@/components/account/account-shell";
import type { AuthMethodConfig } from "@/lib/auth/types";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatInrFromPaise,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import {
  canCancelOrder,
  canRequestOrderReturn,
  reconcileBuyAgainItems,
} from "@/lib/orders/helpers";
import type {
  BuyAgainSummary,
  OrderModuleConfig,
  OrderRecord,
} from "@/lib/orders/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import {
  BuyAgainDialog,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "./order-status-badges";

interface OrderDetailViewProps {
  authConfig: AuthMethodConfig;
  orderConfig: OrderModuleConfig;
  isDemoMode: boolean;
  order: OrderRecord | null;
  productsById: Record<string, Product>;
}

export function OrderDetailView({
  authConfig,
  orderConfig,
  isDemoMode,
  order,
  productsById,
}: OrderDetailViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoOrderCancellations = useStorefrontStore(
    (s) => s.demoOrderCancellations,
  );
  const demoOrderReturns = useStorefrontStore((s) => s.demoOrderReturns);
  const demoSubstitutionResponses = useStorefrontStore(
    (s) => s.demoSubstitutionResponses,
  );
  const addDemoCartItemsBatch = useStorefrontStore(
    (s) => s.addDemoCartItemsBatch,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [buyAgainSummary, setBuyAgainSummary] =
    React.useState<BuyAgainSummary | null>(null);

  if (!order || !isDemoMode) {
    return (
      <AccountShell
        title={dict.orders.notFoundTitle}
        authConfig={authConfig}
        isDemoMode={isDemoMode}
      >
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.notFoundTitle}
          description={dict.orders.notFoundDesc}
          action={
            <Button asChild variant="primary" className="min-h-11">
              <Link href="/account/orders">{dict.orders.backToOrders}</Link>
            </Button>
          }
        />
      </AccountShell>
    );
  }

  const effectiveOrder: OrderRecord = {
    ...order,
    cancellationRequest:
      demoOrderCancellations[order.id] ?? order.cancellationRequest,
    returnRequests: [
      ...(demoOrderReturns[order.id] ?? []),
      ...order.returnRequests,
    ],
    substitutions: order.substitutions.map((s) => ({
      ...s,
      status: demoSubstitutionResponses[order.id]?.[s.id] ?? s.status,
    })),
  };

  const allowCancel = canCancelOrder(effectiveOrder, orderConfig);
  const allowReturn = canRequestOrderReturn(effectiveOrder, orderConfig);
  const pendingSub = effectiveOrder.substitutions.some(
    (s) => s.status === "pending",
  );

  const handleBuyAgain = () => {
    const result = reconcileBuyAgainItems({
      order: effectiveOrder,
      productsById,
      isDemoMode,
    });
    if (result.cartAdditions.length > 0) {
      addDemoCartItemsBatch(result.cartAdditions);
    }
    setBuyAgainSummary(result.summary);
  };

  return (
    <AccountShell
      title={`${effectiveOrder.orderReference}`}
      subtitle={`${dict.orders.detailsSubtitle} · ${effectiveOrder.createdAtLabel}`}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={effectiveOrder.status} />
          <PaymentStatusBadge status={effectiveOrder.paymentStatus} />
          {effectiveOrder.cancellationRequest ? (
            <Badge variant="outline">{dict.orders.cancelPendingBadge}</Badge>
          ) : null}
        </div>
        <Button asChild variant="outline" size="sm" className="min-h-10">
          <Link href="/account/orders">{dict.orders.backToOrders}</Link>
        </Button>
      </div>

      {/* Action buttons gated cleanly by policy & state */}
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="primary" size="sm" className="min-h-11">
          <Link href={`/account/orders/${effectiveOrder.id}/track`}>
            <Truck className="h-4 w-4" aria-hidden="true" />
            {dict.orders.trackOrder}
          </Link>
        </Button>
        {orderConfig.invoiceEnabled && effectiveOrder.invoice.available ? (
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <Link href={`/account/orders/${effectiveOrder.id}/invoice`}>
              {dict.orders.viewInvoice}
            </Link>
          </Button>
        ) : null}
        {pendingSub && orderConfig.substitutionEnabled ? (
          <Button asChild variant="secondary" size="sm" className="min-h-11">
            <Link href={`/account/orders/${effectiveOrder.id}/substitution`}>
              {dict.orders.reviewSubstitution}
            </Link>
          </Button>
        ) : null}
        {allowCancel ? (
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <Link href={`/account/orders/${effectiveOrder.id}/cancel`}>
              {dict.orders.requestCancel}
            </Link>
          </Button>
        ) : null}
        {allowReturn ? (
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <Link href={`/account/orders/${effectiveOrder.id}/return`}>
              {dict.orders.requestReturn}
            </Link>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleBuyAgain}
          className="min-h-11"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {dict.orders.buyAgain}
        </Button>
        <Button asChild variant="ghost" size="sm" className="min-h-11">
          <Link href="/contact">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            {dict.account.cards.helpTitle}
          </Link>
        </Button>
      </div>

      {/* Substitutions notice */}
      {effectiveOrder.substitutions.length > 0 ? (
        <Alert variant={pendingSub ? "warning" : "info"}>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>{dict.orders.substitutionNotice}</span>
            <Link
              href={`/account/orders/${effectiveOrder.id}/substitution`}
              className="font-semibold underline"
            >
              {dict.orders.reviewSubstitution}
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Ordered Items Historical Snapshot */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
            {dict.orders.orderedItemsHeading}
          </h2>
          <p className="text-xs text-[var(--okmart-muted-fg)]">
            {dict.orders.historicalPriceNote}
          </p>

          <ul className="divide-y divide-[var(--okmart-border)]">
            {effectiveOrder.items.map((item) => {
              const dynamicReturned = effectiveOrder.returnRequests.reduce(
                (sum, r) =>
                  sum +
                  r.items
                    .filter((ri) => ri.orderItemId === item.id)
                    .reduce((s2, ri) => s2 + ri.quantity, 0),
                0,
              );
              const totalReturned =
                item.previouslyReturnedQuantity + dynamicReturned;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Image
                      src={sanitizeImageSrc(
                        item.imageSrc,
                        FALLBACK_PRODUCT_IMAGE,
                      )}
                      alt={getLocalizedText(item.historicalName, locale)}
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] object-cover"
                    />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[var(--okmart-fg)]">
                        {getLocalizedText(item.historicalName, locale)}
                      </p>
                      <p className="text-[var(--okmart-muted-fg)] tabular-nums">
                        {item.historicalUnitText} ·{" "}
                        {formatInrFromPaise(item.historicalUnitPricePaise)}
                      </p>
                      <p className="text-[var(--okmart-muted-fg)] tabular-nums">
                        {dict.orders.requestedQtyLabel}:{" "}
                        {item.requestedQuantity} ·{" "}
                        {dict.orders.fulfilledQtyLabel}:{" "}
                        {item.fulfilledQuantity}
                        {totalReturned > 0
                          ? ` · ${dict.orders.returnedQtyLabel}: ${totalReturned}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-[var(--okmart-fg)] tabular-nums">
                    {formatInrFromPaise(item.lineTotalPaise)}
                  </p>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {/* Adjustments & Refunds */}
      {effectiveOrder.adjustments.length > 0 ||
      effectiveOrder.refunds.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {effectiveOrder.adjustments.length > 0 ? (
            <Card>
              <CardContent className="space-y-2 p-4 text-xs">
                <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
                  {dict.orders.adjustmentsHeading}
                </h2>
                {effectiveOrder.adjustments.map((adj) => (
                  <div key={adj.id} className="flex justify-between gap-2">
                    <span className="text-[var(--okmart-muted-fg)]">
                      {getLocalizedText(adj.reason, locale)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {adj.amountPaise < 0
                        ? `−${formatInrFromPaise(Math.abs(adj.amountPaise))}`
                        : formatInrFromPaise(adj.amountPaise)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {effectiveOrder.refunds.length > 0 ? (
            <Card>
              <CardContent className="space-y-2 p-4 text-xs">
                <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
                  {dict.orders.refundsHeading}
                </h2>
                {effectiveOrder.refunds.map((ref) => (
                  <div key={ref.id} className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[var(--okmart-fg)]">
                        {getLocalizedText(ref.methodLabel, locale)}
                      </p>
                      <p className="text-[var(--okmart-muted-fg)]">
                        {ref.reference ?? ref.id} ·{" "}
                        {dict.orders.refundStatusLabels[ref.status]}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums">
                      {formatInrFromPaise(ref.amountPaise)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* Payment & Delivery Address Snapshot */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 p-4 text-xs">
            <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
              {dict.orders.deliveryAddressHeading}
            </h2>
            <p className="flex items-start gap-1.5 text-[var(--okmart-fg)] font-semibold">
              <MapPin
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{effectiveOrder.addressSnapshot.recipientName}</span>
            </p>
            <p className="text-[var(--okmart-muted-fg)]">
              {effectiveOrder.addressSnapshot.houseFlat},{" "}
              {effectiveOrder.addressSnapshot.streetArea},{" "}
              {effectiveOrder.addressSnapshot.city},{" "}
              {effectiveOrder.addressSnapshot.state} –{" "}
              {effectiveOrder.addressSnapshot.pincode}
            </p>
            {effectiveOrder.deliverySlotLabel ? (
              <p className="text-[var(--okmart-muted-fg)]">
                {getLocalizedText(effectiveOrder.deliverySlotLabel, locale)}
              </p>
            ) : null}
            {effectiveOrder.deliveryInstructions ? (
              <p className="text-[var(--okmart-muted-fg)]">
                {effectiveOrder.deliveryInstructions}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-4 text-xs">
            <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
              {dict.orders.paymentAndSummaryHeading}
            </h2>
            <div className="flex justify-between">
              <span className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.paymentLabels[effectiveOrder.paymentMethod]}
              </span>
              <PaymentStatusBadge status={effectiveOrder.paymentStatus} />
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--okmart-muted-fg)]">
                {dict.cartFull.itemsSubtotalLabel}
              </span>
              <span className="tabular-nums">
                {formatInrFromPaise(effectiveOrder.pricing.subtotalPaise)}
              </span>
            </div>
            {effectiveOrder.pricing.discountPaise > 0 ? (
              <div className="flex justify-between text-[var(--okmart-primary)]">
                <span>{dict.cartFull.couponDiscountLabel}</span>
                <span className="tabular-nums">
                  −{formatInrFromPaise(effectiveOrder.pricing.discountPaise)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span className="text-[var(--okmart-muted-fg)]">
                {dict.cartFull.deliveryFeeLabel}
              </span>
              <span className="tabular-nums">
                {effectiveOrder.pricing.deliveryFeePaise === 0
                  ? dict.cartFull.freeLabel
                  : formatInrFromPaise(effectiveOrder.pricing.deliveryFeePaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--okmart-border)] pt-2 text-sm font-bold">
              <span>{dict.cartFull.estimatedTotalLabel}</span>
              <span className="tabular-nums">
                {formatInrFromPaise(effectiveOrder.pricing.totalPaise)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <BuyAgainDialog
        summary={buyAgainSummary}
        onClose={() => setBuyAgainSummary(null)}
      />
    </AccountShell>
  );
}
