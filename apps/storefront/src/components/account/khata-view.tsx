"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  Label,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Wallet,
  cn,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import {
  computeKhataUtilizationPercent,
  filterAndPaginateLedger,
  validateKhataRepaymentAmount,
} from "@/lib/khata/helpers";
import type {
  KhataAccountRecord,
  KhataLedgerTransaction,
  KhataRepaymentMethodId,
  KhataTransactionType,
} from "@/lib/khata/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface KhataViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  khataAccount: KhataAccountRecord;
  transactions: KhataLedgerTransaction[];
}

const LEDGER_FILTERS: Array<KhataTransactionType | "all"> = [
  "all",
  "credit_purchase",
  "repayment",
  "refund_adjustment",
  "manual_adjustment",
];

export function KhataView({
  authConfig,
  isDemoMode,
  khataAccount,
  transactions,
}: KhataViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoKhataRepaymentOutcome = useStorefrontStore(
    (s) => s.demoKhataRepaymentOutcome,
  );
  const setDemoKhataRepaymentOutcome = useStorefrontStore(
    (s) => s.setDemoKhataRepaymentOutcome,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [typeFilter, setTypeFilter] = React.useState<
    KhataTransactionType | "all"
  >("all");
  const [page, setPage] = React.useState(1);

  const [repayOpen, setRepayOpen] = React.useState(false);
  const [repayAmountInput, setRepayAmountInput] = React.useState("");
  const [repayMethod, setRepayMethod] =
    React.useState<KhataRepaymentMethodId>("upi_qr");
  const [repayError, setRepayError] = React.useState<string | null>(null);

  const utilizationPct = computeKhataUtilizationPercent(
    khataAccount.creditLimitPaise,
    khataAccount.outstandingPaise,
  );

  const ledger = filterAndPaginateLedger({
    transactions,
    typeFilter,
    page,
    pageSize: 4,
  });

  const handleOpenRepay = () => {
    setRepayError(null);
    setRepayAmountInput(String(khataAccount.outstandingPaise / 100));
    setRepayOpen(true);
  };

  const handleSubmitRepay = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateKhataRepaymentAmount({
      rawRupeesInput: repayAmountInput,
      outstandingPaise: khataAccount.outstandingPaise,
    });
    if (!check.valid) {
      setRepayError(
        check.reason === "exceeds_outstanding"
          ? dict.khata.repayExceedsError
          : dict.khata.repayInvalidError,
      );
      return;
    }
    setRepayError(null);
    setDemoKhataRepaymentOutcome({
      reference: `REP-PREVIEW-${Date.now()}`,
      amountPaise: check.amountPaise,
      method: repayMethod,
      status:
        repayMethod === "upi_qr" ? "pending_verification" : "preview_submitted",
    });
    setRepayOpen(false);
  };

  const canRepay =
    khataAccount.enabled &&
    khataAccount.status === "approved" &&
    khataAccount.outstandingPaise > 0;

  return (
    <AccountShell
      title={dict.khata.pageTitle}
      subtitle={dict.khata.pageSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {!khataAccount.enabled ? (
        <EmptyState
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
          title={dict.khata.disabledTitle}
          description={dict.khata.disabledDesc}
        />
      ) : (
        <div className="space-y-5">
          <Alert variant="info">
            <AlertDescription>{dict.khata.demoLedgerBanner}</AlertDescription>
          </Alert>

          {demoKhataRepaymentOutcome ? (
            <Alert variant="warning">
              <AlertDescription>
                <strong>{demoKhataRepaymentOutcome.reference}</strong> (
                {formatInrFromPaise(demoKhataRepaymentOutcome.amountPaise)}):{" "}
                {dict.khata.repayPendingNotice}
              </AlertDescription>
            </Alert>
          ) : null}

          <Card>
            <CardContent className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wallet
                    className="h-5 w-5 text-[var(--okmart-primary)]"
                    aria-hidden="true"
                  />
                  <Badge
                    variant={
                      khataAccount.status === "approved" ? "default" : "outline"
                    }
                  >
                    {dict.khata.statusLabels[khataAccount.status]}
                  </Badge>
                </div>

                {canRepay ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleOpenRepay}
                    className="min-h-11"
                  >
                    {dict.khata.repayButton}
                  </Button>
                ) : null}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3">
                  <p className="text-xs text-[var(--okmart-muted-fg)]">
                    {dict.khata.limitLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--okmart-fg)] tabular-nums">
                    {formatInrFromPaise(khataAccount.creditLimitPaise)}
                  </p>
                </div>

                <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3">
                  <p className="text-xs text-[var(--okmart-muted-fg)]">
                    {dict.khata.outstandingLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--okmart-fg)] tabular-nums">
                    {formatInrFromPaise(khataAccount.outstandingPaise)}
                  </p>
                </div>

                <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3">
                  <p className="text-xs text-[var(--okmart-muted-fg)]">
                    {dict.khata.availableLabel}
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--okmart-primary)] tabular-nums">
                    {formatInrFromPaise(khataAccount.availableCreditPaise)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--okmart-muted-fg)]">
                  <span>{dict.khata.utilizationLabel}</span>
                  <span className="tabular-nums font-semibold">
                    {utilizationPct}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={utilizationPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={dict.khata.utilizationLabel}
                  className="h-2 w-full overflow-hidden rounded-full bg-[var(--okmart-muted)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--okmart-primary)]"
                    style={{ width: `${utilizationPct}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--okmart-muted-fg)]">
                  {getLocalizedText(khataAccount.termsSummary, locale)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Immutable Transaction History Ledger */}
          <Card>
            <CardContent className="space-y-4 p-4 sm:p-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
                  {dict.khata.ledgerHeading}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {LEDGER_FILTERS.map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      aria-pressed={typeFilter === tf}
                      onClick={() => {
                        setTypeFilter(tf);
                        setPage(1);
                      }}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-full border px-2.5 text-xs font-medium",
                        typeFilter === tf
                          ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                          : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-muted-fg)]",
                      )}
                    >
                      {tf === "all"
                        ? dict.khata.typeFilterAll
                        : dict.khata.typeLabels[tf]}
                    </button>
                  ))}
                </div>
              </div>

              {ledger.transactions.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--okmart-muted-fg)]">
                  {dict.khata.ledgerEmpty}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{dict.khata.colDate}</TableHead>
                        <TableHead>{dict.khata.colReference}</TableHead>
                        <TableHead>{dict.khata.colType}</TableHead>
                        <TableHead className="text-right">
                          {dict.khata.colAmount}
                        </TableHead>
                        <TableHead className="text-right">
                          {dict.khata.colBalance}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ledger.transactions.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell className="whitespace-nowrap text-xs">
                            {tx.dateLabel}
                          </TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">
                            {tx.reference}
                            {tx.orderReference ? ` (${tx.orderReference})` : ""}
                          </TableCell>
                          <TableCell className="text-xs">
                            {dict.khata.typeLabels[tx.type]}
                          </TableCell>
                          <TableCell
                            className={cn(
                              "text-right text-xs font-bold tabular-nums",
                              tx.direction === "credit"
                                ? "text-[var(--okmart-primary)]"
                                : "text-[var(--okmart-fg)]",
                            )}
                          >
                            {tx.direction === "credit" ? "−" : "+"}
                            {formatInrFromPaise(tx.amountPaise)}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {formatInrFromPaise(tx.runningBalancePaise)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {ledger.totalPages > 1 ? (
                <div className="flex justify-center pt-2">
                  <Pagination
                    currentPage={ledger.page}
                    totalPages={ledger.totalPages}
                    onPageChange={setPage}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Dialog open={repayOpen} onOpenChange={setRepayOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{dict.khata.repayDialogTitle}</DialogTitle>
                <DialogDescription>
                  {dict.khata.repayDialogDesc}
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleSubmitRepay}
                className="space-y-4"
                noValidate
              >
                <div className="flex items-center justify-between gap-2 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] px-3 py-2 text-xs">
                  <span>{dict.khata.outstandingLabel}:</span>
                  <strong className="tabular-nums">
                    {formatInrFromPaise(khataAccount.outstandingPaise)}
                  </strong>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="khata-repay-amount">
                      {dict.khata.repayPartialLabel}
                    </Label>
                    <button
                      type="button"
                      onClick={() => {
                        setRepayError(null);
                        setRepayAmountInput(
                          String(khataAccount.outstandingPaise / 100),
                        );
                      }}
                      className="cursor-pointer text-xs font-semibold text-[var(--okmart-primary)] hover:underline"
                    >
                      {dict.khata.repayFullButton}
                    </button>
                  </div>
                  <Input
                    id="khata-repay-amount"
                    inputMode="decimal"
                    value={repayAmountInput}
                    onChange={(e) => {
                      setRepayError(null);
                      setRepayAmountInput(e.target.value);
                    }}
                    className="min-h-11"
                  />
                  {repayError ? (
                    <p
                      role="alert"
                      className="text-xs text-[var(--okmart-error)]"
                    >
                      {repayError}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label>{dict.khata.repayMethodLabel}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["upi_qr", "razorpay"] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        aria-pressed={repayMethod === method}
                        onClick={() => setRepayMethod(method)}
                        className={cn(
                          "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-xs font-semibold",
                          repayMethod === method
                            ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                            : "border-[var(--okmart-border)] bg-[var(--okmart-bg)]",
                        )}
                      >
                        {method === "upi_qr" ? "UPI QR" : "Razorpay"}
                      </button>
                    ))}
                  </div>
                </div>

                <DialogFooter className="gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRepayOpen(false)}
                    className="min-h-11"
                  >
                    {dict.account.cancelButton}
                  </Button>
                  <Button type="submit" variant="primary" className="min-h-11">
                    {dict.khata.repaySubmitButton}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </AccountShell>
  );
}
