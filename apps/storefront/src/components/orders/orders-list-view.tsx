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
  Input,
  Pagination,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  cn,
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
  filterAndPaginateOrders,
  reconcileBuyAgainItems,
} from "@/lib/orders/helpers";
import type {
  BuyAgainSummary,
  OrderDateFilter,
  OrderFilterCategory,
  OrderRecord,
} from "@/lib/orders/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import {
  BuyAgainDialog,
  OrderStatusBadge,
  PaymentStatusBadge,
} from "./order-status-badges";

interface OrdersListViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  orders: OrderRecord[];
  productsById: Record<string, Product>;
}

const CATEGORIES: OrderFilterCategory[] = [
  "all",
  "active",
  "delivered",
  "cancelled",
  "returns",
];

const DATE_FILTERS: OrderDateFilter[] = ["all", "last_30_days", "older"];

export function OrdersListView({
  authConfig,
  isDemoMode,
  orders,
  productsById,
}: OrdersListViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoOrderCancellations = useStorefrontStore(
    (s) => s.demoOrderCancellations,
  );
  const demoOrderReturns = useStorefrontStore((s) => s.demoOrderReturns);
  const addDemoCartItemsBatch = useStorefrontStore(
    (s) => s.addDemoCartItemsBatch,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<OrderFilterCategory>("all");
  const [dateFilter, setDateFilter] = React.useState<OrderDateFilter>("all");
  const [page, setPage] = React.useState(1);
  const [buyAgainSummary, setBuyAgainSummary] =
    React.useState<BuyAgainSummary | null>(null);

  const enrichedOrders = React.useMemo(
    () =>
      orders.map((order) => ({
        ...order,
        cancellationRequest:
          demoOrderCancellations[order.id] ?? order.cancellationRequest,
        returnRequests: [
          ...(demoOrderReturns[order.id] ?? []),
          ...order.returnRequests,
        ],
      })),
    [orders, demoOrderCancellations, demoOrderReturns],
  );

  const paginated = filterAndPaginateOrders({
    orders: enrichedOrders,
    query,
    category,
    dateFilter,
    page,
    pageSize: 4,
  });

  const handleBuyAgain = (order: OrderRecord) => {
    const result = reconcileBuyAgainItems({
      order,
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
      title={dict.orders.pageTitle}
      subtitle={dict.orders.pageSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {isDemoMode ? (
        <Alert variant="info">
          <AlertDescription>{dict.orders.demoOrdersBanner}</AlertDescription>
        </Alert>
      ) : null}

      {/* Search & Filters */}
      <div className="space-y-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--okmart-muted-fg)]"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label={dict.orders.searchPlaceholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={dict.orders.searchPlaceholder}
            className="min-h-11 pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label={dict.orders.pageTitle}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={cn(
                  "min-h-10 cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors",
                  category === cat
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                )}
              >
                {dict.orders.filters[cat]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DATE_FILTERS.map((df) => (
              <button
                key={df}
                type="button"
                aria-pressed={dateFilter === df}
                onClick={() => {
                  setDateFilter(df);
                  setPage(1);
                }}
                className={cn(
                  "min-h-9 cursor-pointer rounded-[var(--okmart-radius)] border px-2.5 text-xs font-medium",
                  dateFilter === df
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-muted-fg)]",
                )}
              >
                {dict.orders.dateFilters[df]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {paginated.orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.emptyTitle}
          description={dict.orders.emptyDescription}
          action={
            query || category !== "all" || dateFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setDateFilter("all");
                  setPage(1);
                }}
                className="min-h-11"
              >
                {dict.catalog.resetFilters}
              </Button>
            ) : (
              <Button asChild variant="primary" className="min-h-11">
                <Link href="/">{dict.cart.continueShopping}</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {paginated.orders.map((order) => {
            const hasPendingCancel =
              order.cancellationRequest?.status === "pending";
            return (
              <Card key={order.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[var(--okmart-fg)] tabular-nums">
                          {order.orderReference}
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                        {hasPendingCancel ? (
                          <Badge variant="outline">
                            {dict.orders.cancelPendingBadge}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="text-xs text-[var(--okmart-muted-fg)]">
                        {order.createdAtLabel} · {order.items.length}{" "}
                        {dict.orders.itemsWord}
                      </p>
                    </div>

                    <p className="text-base font-bold text-[var(--okmart-fg)] tabular-nums">
                      {formatInrFromPaise(order.pricing.totalPaise)}
                    </p>
                  </div>

                  {/* Historical product image previews */}
                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {order.items.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="flex shrink-0 items-center gap-2 rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] px-2 py-1.5"
                      >
                        <Image
                          src={sanitizeImageSrc(
                            item.imageSrc,
                            FALLBACK_PRODUCT_IMAGE,
                          )}
                          alt={getLocalizedText(item.historicalName, locale)}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded object-cover"
                        />
                        <span className="max-w-[140px] truncate text-xs text-[var(--okmart-fg)]">
                          {getLocalizedText(item.historicalName, locale)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--okmart-border)] pt-3">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="min-h-10"
                    >
                      <Link href={`/account/orders/${order.id}`}>
                        {dict.orders.viewDetails}
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="min-h-10"
                    >
                      <Link href={`/account/orders/${order.id}/track`}>
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        {dict.orders.trackOrder}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleBuyAgain(order)}
                      className="min-h-10"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.orders.buyAgain}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {paginated.totalPages > 1 ? (
            <div className="flex justify-center pt-2">
              <Pagination
                currentPage={paginated.page}
                totalPages={paginated.totalPages}
                onPageChange={setPage}
              />
            </div>
          ) : null}
        </div>
      )}

      <BuyAgainDialog
        summary={buyAgainSummary}
        onClose={() => setBuyAgainSummary(null)}
      />
    </AccountShell>
  );
}
