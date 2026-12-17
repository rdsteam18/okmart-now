"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Check,
  Checkbox,
  Clock,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Download,
  EmptyState,
  Input,
  Label,
  Mail,
  RefreshCw,
  ShoppingBag,
  cn,
} from "@okmart/ui";
import { AccountShell } from "@/components/account/account-shell";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import {
  canCancelOrder,
  canRequestOrderReturn,
  canRespondToSubstitution,
  getReturnableQuantity,
  validateReturnSelection,
} from "@/lib/orders/helpers";
import type {
  OrderModuleConfig,
  OrderRecord,
  ReturnRequestItemInput,
} from "@/lib/orders/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { OrderStatusBadge, PaymentStatusBadge } from "./order-status-badges";

interface OrderSubpageProps {
  authConfig: AuthMethodConfig;
  orderConfig: OrderModuleConfig;
  isDemoMode: boolean;
  order: OrderRecord | null;
}

function OrderMissingFallback({
  authConfig,
  isDemoMode,
}: {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const dict = getStorefrontDictionary(hydrated ? language : "en");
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

export function OrderTrackingView({
  authConfig,
  isDemoMode,
  order,
}: Omit<OrderSubpageProps, "orderConfig">) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [refreshed, setRefreshed] = React.useState(false);

  if (!order || !isDemoMode) {
    return (
      <OrderMissingFallback authConfig={authConfig} isDemoMode={isDemoMode} />
    );
  }

  return (
    <AccountShell
      title={`${dict.orders.trackingTitle} — ${order.orderReference}`}
      subtitle={dict.orders.trackingSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshed(true)}
            className="min-h-10"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.orders.refreshTrackingButton}
          </Button>
          <Button asChild variant="outline" size="sm" className="min-h-10">
            <Link href={`/account/orders/${order.id}`}>
              {dict.orders.backToOrderDetails}
            </Link>
          </Button>
        </div>
      </div>

      {refreshed ? (
        <Alert variant="info">
          <AlertDescription>
            {dict.orders.trackingRefreshedNotice}
          </AlertDescription>
        </Alert>
      ) : null}

      {order.deliveryDelayNote ? (
        <Alert variant="warning">
          <AlertDescription>
            {getLocalizedText(order.deliveryDelayNote, locale)}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--okmart-border)] pb-3 text-xs text-[var(--okmart-muted-fg)]">
            <span>
              {dict.orders.lastUpdatedPrefix}{" "}
              <strong className="text-[var(--okmart-fg)]">
                {order.lastUpdatedLabel}
              </strong>
            </span>
            {order.estimatedWindowLabel ? (
              <span>
                {dict.orders.estimatedWindowLabel}:{" "}
                {getLocalizedText(order.estimatedWindowLabel, locale)}
              </span>
            ) : null}
          </div>

          <ol className="space-y-4">
            {order.events.map((ev) => (
              <li key={ev.id} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                    ev.completed || ev.current
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
                      : "border-[var(--okmart-border)] bg-[var(--okmart-muted)] text-[var(--okmart-muted-fg)]",
                  )}
                >
                  {ev.completed ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                </span>
                <div className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[var(--okmart-fg)]">
                      {getLocalizedText(ev.title, locale)}
                    </span>
                    {ev.current ? (
                      <Badge variant="default">Current stage</Badge>
                    ) : null}
                  </div>
                  {ev.description ? (
                    <p className="text-[var(--okmart-muted-fg)]">
                      {getLocalizedText(ev.description, locale)}
                    </p>
                  ) : null}
                  {ev.timestampLabel ? (
                    <p className="text-[var(--okmart-muted-fg)]">
                      {ev.timestampLabel}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </AccountShell>
  );
}

export function OrderInvoiceView({
  authConfig,
  orderConfig,
  isDemoMode,
  order,
}: OrderSubpageProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoInvoiceEmailSentIds = useStorefrontStore(
    (s) => s.demoInvoiceEmailSentIds,
  );
  const markDemoInvoiceEmailed = useStorefrontStore(
    (s) => s.markDemoInvoiceEmailed,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [pdfNotice, setPdfNotice] = React.useState(false);

  if (!order || !isDemoMode) {
    return (
      <OrderMissingFallback authConfig={authConfig} isDemoMode={isDemoMode} />
    );
  }

  const emailSent = demoInvoiceEmailSentIds.includes(order.id);
  const available = orderConfig.invoiceEnabled && order.invoice.available;

  return (
    <AccountShell
      title={`${dict.orders.invoiceTitle} — ${order.orderReference}`}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Alert variant="warning">
        <AlertDescription className="font-semibold">
          {dict.orders.invoiceBanner}
        </AlertDescription>
      </Alert>

      {!available ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.invoiceTitle}
          description={dict.orders.invoiceUnavailable}
          action={
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => window.print()}
              className="min-h-11"
            >
              {dict.orders.invoicePrintButton}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPdfNotice(true)}
              className="min-h-11"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {dict.orders.invoiceDownloadButton}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={emailSent}
              onClick={() => markDemoInvoiceEmailed(order.id)}
              className="min-h-11"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {dict.orders.invoiceEmailButton}
            </Button>
            <Button asChild variant="ghost" size="sm" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          </div>

          {pdfNotice ? (
            <Alert variant="info" className="print:hidden">
              <AlertDescription>
                {dict.orders.invoiceDownloadNotice}
              </AlertDescription>
            </Alert>
          ) : null}

          {emailSent ? (
            <Alert variant="success" className="print:hidden">
              <AlertDescription>
                {dict.orders.invoiceEmailSentNotice}
              </AlertDescription>
            </Alert>
          ) : null}

          <Card className="print:border-none print:shadow-none">
            <CardContent className="space-y-4 p-5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--okmart-border)] pb-3">
                <div>
                  <p className="text-base font-bold text-[var(--okmart-fg)]">
                    {order.invoice.merchantName}
                  </p>
                  <p className="text-[var(--okmart-muted-fg)]">
                    DEMO — NOT A TAX INVOICE
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[var(--okmart-fg)]">
                    {order.invoice.invoiceReference}
                  </p>
                  <p className="text-[var(--okmart-muted-fg)]">
                    {order.invoice.issuedDateLabel}
                  </p>
                  <p className="text-[var(--okmart-muted-fg)]">
                    {order.orderReference}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-[var(--okmart-border)] text-[var(--okmart-muted-fg)]">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Item</th>
                      <th className="py-2 pr-3 font-semibold">Qty</th>
                      <th className="py-2 pr-3 font-semibold text-right">
                        Rate
                      </th>
                      <th className="py-2 font-semibold text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--okmart-border)]">
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2 pr-3">
                          {getLocalizedText(item.historicalName, locale)} (
                          {item.historicalUnitText})
                        </td>
                        <td className="py-2 pr-3 tabular-nums">
                          {item.fulfilledQuantity}
                        </td>
                        <td className="py-2 pr-3 text-right tabular-nums">
                          {formatInrFromPaise(item.historicalUnitPricePaise)}
                        </td>
                        <td className="py-2 text-right font-semibold tabular-nums">
                          {formatInrFromPaise(item.lineTotalPaise)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1 border-t border-[var(--okmart-border)] pt-3">
                <div className="flex justify-between">
                  <span className="text-[var(--okmart-muted-fg)]">
                    {dict.cartFull.itemsSubtotalLabel}
                  </span>
                  <span className="tabular-nums">
                    {formatInrFromPaise(order.invoice.itemsSubtotalPaise)}
                  </span>
                </div>
                {order.invoice.discountPaise > 0 ? (
                  <div className="flex justify-between text-[var(--okmart-primary)]">
                    <span>{dict.cartFull.couponDiscountLabel}</span>
                    <span className="tabular-nums">
                      −{formatInrFromPaise(order.invoice.discountPaise)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-[var(--okmart-muted-fg)]">
                    {dict.cartFull.deliveryFeeLabel}
                  </span>
                  <span className="tabular-nums">
                    {formatInrFromPaise(order.invoice.deliveryFeePaise)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--okmart-border)] pt-2 text-sm font-bold">
                  <span>{dict.cartFull.estimatedTotalLabel}</span>
                  <span className="tabular-nums">
                    {formatInrFromPaise(order.invoice.totalPaise)}
                  </span>
                </div>
                {!order.invoice.gstConfigured ? (
                  <p className="pt-2 text-[var(--okmart-muted-fg)]">
                    {dict.orders.invoiceNoGstNote}
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </AccountShell>
  );
}

export function OrderCancelView({
  authConfig,
  orderConfig,
  isDemoMode,
  order,
}: OrderSubpageProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoOrderCancellations = useStorefrontStore(
    (s) => s.demoOrderCancellations,
  );
  const submitDemoOrderCancellation = useStorefrontStore(
    (s) => s.submitDemoOrderCancellation,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [reasonCode, setReasonCode] = React.useState(
    () => orderConfig.configuredCancellationReasons[0]?.code ?? "changed_mind",
  );
  const [note, setNote] = React.useState("");
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  if (!order || !isDemoMode) {
    return (
      <OrderMissingFallback authConfig={authConfig} isDemoMode={isDemoMode} />
    );
  }

  const effectiveOrder: OrderRecord = {
    ...order,
    cancellationRequest:
      demoOrderCancellations[order.id] ?? order.cancellationRequest,
  };
  const existing = effectiveOrder.cancellationRequest;
  const eligible = canCancelOrder(effectiveOrder, orderConfig);

  return (
    <AccountShell
      title={`${dict.orders.cancelTitle} — ${order.orderReference}`}
      subtitle={dict.orders.cancelSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {existing ? (
        <Card>
          <CardContent className="space-y-3 p-4">
            <Badge variant="default">{dict.orders.cancelPendingBadge}</Badge>
            <p className="text-xs text-[var(--okmart-muted-fg)]">
              {getLocalizedText(existing.refundEligibilityLabel, locale)}
            </p>
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : !eligible ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.cancelTitle}
          description={dict.orders.cancelUnavailable}
          action={
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="space-y-2">
              <Label>{dict.orders.cancelReasonLabel}</Label>
              <div className="space-y-2">
                {orderConfig.configuredCancellationReasons.map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    aria-pressed={reasonCode === r.code}
                    onClick={() => setReasonCode(r.code)}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer items-center justify-between rounded-[var(--okmart-radius)] border px-3 text-left text-xs font-medium",
                      reasonCode === r.code
                        ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                        : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)]",
                    )}
                  >
                    <span>{getLocalizedText(r.label, locale)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cancel-note">{dict.orders.cancelNoteLabel}</Label>
              <Input
                id="cancel-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="min-h-11"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => setConfirmOpen(true)}
                className="min-h-11"
              >
                {dict.orders.cancelSubmitButton}
              </Button>
              <Button asChild variant="outline" className="min-h-11">
                <Link href={`/account/orders/${order.id}`}>
                  {dict.account.cancelButton}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.orders.cancelConfirmTitle}</DialogTitle>
            <DialogDescription>
              {dict.orders.cancelConfirmDesc}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              className="min-h-11"
            >
              {dict.account.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                submitDemoOrderCancellation(order.id, {
                  reasonCode,
                  note: note.trim() || undefined,
                  status: "pending",
                  refundEligibilityLabel: {
                    en: "Pending review — merchant confirms eligibility & any original-method refund in B4.",
                    hi: "समीक्षा लंबित — B4 में मर्चेंट पात्रता और रिफ़ंड की पुष्टि करेगा।",
                  },
                  requestedAtLabel: "Recorded in demo session",
                });
                setConfirmOpen(false);
              }}
              className="min-h-11"
            >
              {dict.orders.cancelSubmitButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AccountShell>
  );
}

export function OrderReturnView({
  authConfig,
  orderConfig,
  isDemoMode,
  order,
}: OrderSubpageProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoOrderReturns = useStorefrontStore((s) => s.demoOrderReturns);
  const submitDemoOrderReturn = useStorefrontStore(
    (s) => s.submitDemoOrderReturn,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [quantities, setQuantities] = React.useState<Record<string, number>>(
    {},
  );
  const [reasonCode, setReasonCode] = React.useState(
    () => orderConfig.configuredReturnReasons[0]?.code ?? "damaged",
  );
  const [resolution, setResolution] = React.useState<"return" | "replacement">(
    "return",
  );
  const [evidenceName, setEvidenceName] = React.useState("");
  const [error, setError] = React.useState(false);

  if (!order || !isDemoMode) {
    return (
      <OrderMissingFallback authConfig={authConfig} isDemoMode={isDemoMode} />
    );
  }

  const submittedList = demoOrderReturns[order.id] ?? [];
  const eligible = canRequestOrderReturn(order, orderConfig);

  const toggleItem = (id: string) => {
    setError(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setQuantities((prev) => ({ ...prev, [id]: prev[id] ?? 1 }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requestedItems: ReturnRequestItemInput[] = selectedIds.map((id) => ({
      orderItemId: id,
      quantity: quantities[id] ?? 1,
      reasonCode,
      resolution,
    }));

    const check = validateReturnSelection({
      order,
      config: orderConfig,
      requestedItems,
    });
    if (!check.valid) {
      setError(true);
      return;
    }
    setError(false);
    submitDemoOrderReturn(order.id, {
      id: `ret-${Date.now()}`,
      items: requestedItems,
      evidenceFileName: evidenceName.trim() || undefined,
      status: "pending",
      requestedAtLabel: "Recorded in demo session",
    });
  };

  return (
    <AccountShell
      title={`${dict.orders.returnTitle} — ${order.orderReference}`}
      subtitle={dict.orders.returnSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {submittedList.length > 0 ? (
        <Alert variant="success">
          <AlertDescription>{dict.orders.returnPendingNotice}</AlertDescription>
        </Alert>
      ) : null}

      {!eligible ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.returnTitle}
          description={dict.orders.returnUnavailable}
          action={
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          }
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardContent className="space-y-3 p-4">
              {order.items.map((item) => {
                const maxReturn = getReturnableQuantity(item);
                const checked = selectedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3 text-xs"
                  >
                    <div className="flex items-start gap-2.5">
                      <Checkbox
                        id={`ret-item-${item.id}`}
                        disabled={maxReturn <= 0}
                        checked={checked}
                        onCheckedChange={() => toggleItem(item.id)}
                      />
                      <Label
                        htmlFor={`ret-item-${item.id}`}
                        className="cursor-pointer space-y-0.5"
                      >
                        <span className="block text-sm font-bold text-[var(--okmart-fg)]">
                          {getLocalizedText(item.historicalName, locale)}
                        </span>
                        <span className="block text-[var(--okmart-muted-fg)]">
                          {item.historicalUnitText} · Max: {maxReturn}
                        </span>
                      </Label>
                    </div>

                    {checked && maxReturn > 1 ? (
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`ret-qty-${item.id}`}>
                          {dict.orders.returnQtyLabel}
                        </Label>
                        <Input
                          id={`ret-qty-${item.id}`}
                          type="number"
                          min={1}
                          max={maxReturn}
                          value={quantities[item.id] ?? 1}
                          onChange={(e) =>
                            setQuantities((prev) => ({
                              ...prev,
                              [item.id]: Number(e.target.value) || 1,
                            }))
                          }
                          className="h-9 w-20"
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-4">
              <div className="space-y-1.5">
                <Label>{dict.orders.returnResolutionLabel}</Label>
                <div className="flex flex-wrap gap-2">
                  {(["return", "replacement"] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      aria-pressed={resolution === res}
                      onClick={() => setResolution(res)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-xs font-semibold",
                        resolution === res
                          ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                          : "border-[var(--okmart-border)] bg-[var(--okmart-bg)]",
                      )}
                    >
                      {res === "return"
                        ? dict.orders.returnOptionReturn
                        : dict.orders.returnOptionReplacement}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>{dict.orders.returnReasonLabel}</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {orderConfig.configuredReturnReasons.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      aria-pressed={reasonCode === r.code}
                      onClick={() => setReasonCode(r.code)}
                      className={cn(
                        "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-left text-xs font-medium",
                        reasonCode === r.code
                          ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                          : "border-[var(--okmart-border)] bg-[var(--okmart-bg)]",
                      )}
                    >
                      {getLocalizedText(r.label, locale)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ret-evidence">
                  {dict.orders.returnEvidenceLabel}
                </Label>
                <Input
                  id="ret-evidence"
                  value={evidenceName}
                  onChange={(e) => setEvidenceName(e.target.value)}
                  placeholder="damaged-pack-photo.jpg"
                  className="min-h-11"
                />
              </div>

              {error ? (
                <p role="alert" className="text-xs text-[var(--okmart-error)]">
                  {dict.orders.returnValidationError}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" className="min-h-11">
                  {dict.orders.returnSubmitButton}
                </Button>
                <Button asChild variant="outline" className="min-h-11">
                  <Link href={`/account/orders/${order.id}`}>
                    {dict.orders.backToOrderDetails}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </AccountShell>
  );
}

export function OrderSubstitutionView({
  authConfig,
  orderConfig,
  isDemoMode,
  order,
}: OrderSubpageProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoSubstitutionResponses = useStorefrontStore(
    (s) => s.demoSubstitutionResponses,
  );
  const respondDemoSubstitution = useStorefrontStore(
    (s) => s.respondDemoSubstitution,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (!order || !isDemoMode) {
    return (
      <OrderMissingFallback authConfig={authConfig} isDemoMode={isDemoMode} />
    );
  }

  return (
    <AccountShell
      title={`${dict.orders.substitutionTitle} — ${order.orderReference}`}
      subtitle={dict.orders.substitutionSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Alert variant="info">
        <AlertDescription>{dict.orders.substitutionNotice}</AlertDescription>
      </Alert>

      {order.substitutions.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" aria-hidden="true" />}
          title={dict.orders.substitutionTitle}
          description={dict.orders.emptyDescription}
          action={
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/account/orders/${order.id}`}>
                {dict.orders.backToOrderDetails}
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {order.substitutions.map((sub) => {
            const effectiveStatus =
              demoSubstitutionResponses[order.id]?.[sub.id] ?? sub.status;
            const actionable = canRespondToSubstitution(
              { ...sub, status: effectiveStatus },
              orderConfig,
            );
            const diffPaise = sub.proposedPricePaise - sub.originalPricePaise;

            return (
              <Card key={sub.id}>
                <CardContent className="space-y-3 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant={
                        effectiveStatus === "approved"
                          ? "default"
                          : effectiveStatus === "rejected" ||
                              effectiveStatus === "expired"
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {effectiveStatus === "approved"
                        ? dict.orders.substitutionApprovedBadge
                        : effectiveStatus === "rejected"
                          ? dict.orders.substitutionRejectedBadge
                          : effectiveStatus === "expired"
                            ? dict.orders.substitutionExpiredBadge
                            : "Pending response"}
                    </Badge>
                    {sub.deadlineLabel ? (
                      <span className="text-[var(--okmart-muted-fg)]">
                        {sub.deadlineLabel}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-[var(--okmart-muted-fg)]">
                    {getLocalizedText(sub.reason, locale)}
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] p-3">
                      <p className="font-semibold text-[var(--okmart-muted-fg)]">
                        {dict.orders.substitutionOriginalLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[var(--okmart-fg)]">
                        {getLocalizedText(sub.originalName, locale)} (
                        {sub.originalVariantLabel} × {sub.originalQuantity})
                      </p>
                      <p className="mt-0.5 tabular-nums">
                        {formatInrFromPaise(sub.originalPricePaise)}
                      </p>
                    </div>

                    <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-accent)]/40 p-3">
                      <p className="font-semibold text-[var(--okmart-primary)]">
                        {dict.orders.substitutionProposedLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[var(--okmart-fg)]">
                        {getLocalizedText(sub.proposedName, locale)} (
                        {sub.proposedVariantLabel} × {sub.proposedQuantity})
                      </p>
                      <p className="mt-0.5 tabular-nums">
                        {formatInrFromPaise(sub.proposedPricePaise)} (
                        {diffPaise >= 0 ? "+" : "−"}
                        {formatInrFromPaise(Math.abs(diffPaise))})
                      </p>
                    </div>
                  </div>

                  {actionable ? (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          respondDemoSubstitution(order.id, sub.id, "approved")
                        }
                        className="min-h-11"
                      >
                        {dict.orders.substitutionApproveButton}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          respondDemoSubstitution(order.id, sub.id, "rejected")
                        }
                        className="min-h-11"
                      >
                        {dict.orders.substitutionRejectButton}
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}

          <Button asChild variant="outline" className="min-h-11">
            <Link href={`/account/orders/${order.id}`}>
              {dict.orders.backToOrderDetails}
            </Link>
          </Button>
        </div>
      )}
    </AccountShell>
  );
}
