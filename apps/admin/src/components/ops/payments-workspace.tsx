"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from "@okmart/ui";
import { formatAdminInrFromPaise } from "@/lib/admin/helpers";
import { calculateRefundableRemainingPaise } from "@/lib/admin-ops/helpers";
import type {
  AdminPaymentMethod,
  AdminPaymentRecord,
} from "@/lib/admin-ops/types";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

export function PaymentsWorkspace() {
  const {
    snapshot,
    verifyManualUpiPayment,
    markPaymentFailedOrReconciled,
    processDemoRefund,
  } = useAdminOps();
  const { toast } = useToast();

  const [methodFilter, setMethodFilter] = React.useState<
    "all" | AdminPaymentMethod
  >("all");
  const [verifyTarget, setVerifyTarget] =
    React.useState<AdminPaymentRecord | null>(null);
  const [utrConfirmInput, setUtrConfirmInput] = React.useState("");

  const [refundTarget, setRefundTarget] =
    React.useState<AdminPaymentRecord | null>(null);
  const [refundPaiseInput, setRefundPaiseInput] = React.useState("");
  const [refundReasonInput, setRefundReasonInput] = React.useState("");

  const filtered = React.useMemo(
    () =>
      snapshot.payments.filter((p) =>
        methodFilter === "all" ? true : p.method === methodFilter,
      ),
    [snapshot.payments, methodFilter],
  );

  const verificationQueue = React.useMemo(
    () =>
      snapshot.payments.filter(
        (p) => p.status === "submitted_utr" || !p.reconciled,
      ),
    [snapshot.payments],
  );

  const handleConfirmUpi = () => {
    if (!verifyTarget) return;
    const res = verifyManualUpiPayment(verifyTarget.id, utrConfirmInput);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Verification failed" });
      return;
    }
    toast({
      variant: "success",
      title: `Demo UPI UTR verified for ${verifyTarget.orderReference}`,
    });
    setVerifyTarget(null);
  };

  const handleConfirmRefund = () => {
    if (!refundTarget) return;
    const res = processDemoRefund(
      refundTarget.id,
      Number(refundPaiseInput) || 0,
      refundReasonInput,
    );
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Refund rejected" });
      return;
    }
    toast({
      variant: "success",
      title: `Recorded demo refund for ${refundTarget.reference}`,
    });
    setRefundTarget(null);
  };

  return (
    <AdminOpsGuard itemId="payments">
      <Tabs defaultValue="all">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <TabsList>
            <TabsTrigger value="all">
              All Payments ({filtered.length})
            </TabsTrigger>
            <TabsTrigger value="queue">
              Verification & Reconciliation ({verificationQueue.length})
            </TabsTrigger>
          </TabsList>

          <Select
            value={methodFilter}
            onValueChange={(v) =>
              setMethodFilter(v as "all" | AdminPaymentMethod)
            }
          >
            <SelectTrigger aria-label="Filter payment method" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              <SelectItem value="upi">Manual UPI QR</SelectItem>
              <SelectItem value="razorpay">Razorpay</SelectItem>
              <SelectItem value="cod">COD</SelectItem>
              <SelectItem value="khata">Khata Credit</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Payments & Refund Administration</CardTitle>
              <CardDescription>
                Submitted manual UPI UTR references remain unverified until
                confirmed. No live gateway or refund payouts execute in demo
                mode.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference / Order</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Amount / Refunded</TableHead>
                      <TableHead>Status & UTR</TableHead>
                      <TableHead>Reconciled</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((pay) => {
                      const remainingRefund =
                        calculateRefundableRemainingPaise(pay);
                      return (
                        <TableRow key={pay.id}>
                          <TableCell className="text-xs">
                            <p className="font-semibold tabular-nums">
                              {pay.reference}
                            </p>
                            <p className="text-muted-foreground tabular-nums">
                              {pay.orderReference} · {pay.customerName}
                            </p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {pay.method.toUpperCase()} ({pay.attempts} try)
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs tabular-nums">
                            <p className="font-semibold">
                              {formatAdminInrFromPaise(pay.amountPaise)}
                            </p>
                            {pay.refundedPaise > 0 && (
                              <p className="text-destructive">
                                Refunded:{" "}
                                {formatAdminInrFromPaise(pay.refundedPaise)}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">
                            <Badge
                              variant={
                                pay.status === "verified"
                                  ? "success"
                                  : pay.status === "submitted_utr"
                                    ? "warning"
                                    : pay.status === "refunded" ||
                                        pay.status === "partially_refunded"
                                      ? "error"
                                      : "outline"
                              }
                            >
                              {pay.status === "submitted_utr"
                                ? "UTR Submitted (Unverified)"
                                : pay.status}
                            </Badge>
                            {pay.submittedUtr && (
                              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                UTR: {pay.submittedUtr}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                markPaymentFailedOrReconciled(
                                  pay.id,
                                  !pay.reconciled,
                                )
                              }
                            >
                              {pay.reconciled ? "Reconciled" : "Pending"}
                            </Button>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1.5">
                              {pay.method === "upi" &&
                                pay.status === "submitted_utr" && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="primary"
                                    onClick={() => {
                                      setVerifyTarget(pay);
                                      setUtrConfirmInput(
                                        pay.submittedUtr ?? "",
                                      );
                                    }}
                                  >
                                    Verify UTR (Demo)
                                  </Button>
                                )}
                              {remainingRefund > 0 && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setRefundTarget(pay);
                                    setRefundPaiseInput(
                                      String(remainingRefund),
                                    );
                                    setRefundReasonInput("");
                                  }}
                                >
                                  Refund
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="queue">
          <Card>
            <CardHeader>
              <CardTitle>Pending Verification & Reconciliation Queue</CardTitle>
              <CardDescription>
                Items waiting for UTR confirmation or COD/Khata reconciliation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {verificationQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">
                      {item.reference} ({item.orderReference}) —{" "}
                      {formatAdminInrFromPaise(item.amountPaise)}
                    </p>
                    <p className="text-muted-foreground">
                      Method: {item.method.toUpperCase()} · Status:{" "}
                      {item.status}
                      {item.submittedUtr
                        ? ` · Submitted UTR (Unverified): ${item.submittedUtr}`
                        : ""}
                    </p>
                  </div>
                  {item.method === "upi" && item.status === "submitted_utr" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setVerifyTarget(item);
                        setUtrConfirmInput(item.submittedUtr ?? "");
                      }}
                    >
                      Verify UTR (Demo)
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Manual UPI UTR Confirmation Dialog */}
      <Dialog
        open={verifyTarget !== null}
        onOpenChange={(open) => {
          if (!open) setVerifyTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify Manual UPI UTR (Demo Simulation)</DialogTitle>
            <DialogDescription>
              Confirming bank settlement updates demo order{" "}
              {verifyTarget?.orderReference} to Verified. Real UPI settlement
              checks enforce server-side in B4.
            </DialogDescription>
          </DialogHeader>
          {verifyTarget && (
            <div className="space-y-3 text-sm">
              <Alert variant="warning">
                <AlertDescription className="text-xs">
                  Customer submitted UTR{" "}
                  <strong className="font-mono">
                    {verifyTarget.submittedUtr}
                  </strong>{" "}
                  for {formatAdminInrFromPaise(verifyTarget.amountPaise)}.
                  Verify against bank statement before confirming.
                </AlertDescription>
              </Alert>
              <div className="space-y-1">
                <Label htmlFor="confirm-utr">Confirm Bank UTR Reference</Label>
                <Input
                  id="confirm-utr"
                  value={utrConfirmInput}
                  onChange={(e) => setUtrConfirmInput(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setVerifyTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleConfirmUpi}
                >
                  Confirm Verified Payment (Demo)
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Bounded Refund Confirmation Dialog */}
      <Dialog
        open={refundTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Demo Refund / Partial Refund — {refundTarget?.reference}
            </DialogTitle>
            <DialogDescription>
              High-risk action foundation: server-side reauthentication enforces
              actual gateway refunds in B4.
            </DialogDescription>
          </DialogHeader>
          {refundTarget && (
            <div className="space-y-3 text-sm">
              <p className="text-xs text-muted-foreground tabular-nums">
                Max eligible refund:{" "}
                {formatAdminInrFromPaise(
                  calculateRefundableRemainingPaise(refundTarget),
                )}{" "}
                ({calculateRefundableRemainingPaise(refundTarget)} paise)
              </p>
              <div className="space-y-1">
                <Label htmlFor="refund-paise">Refund Amount (Paise)</Label>
                <Input
                  id="refund-paise"
                  type="number"
                  min={100}
                  value={refundPaiseInput}
                  onChange={(e) => setRefundPaiseInput(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="refund-reason">Refund Reason</Label>
                <Input
                  id="refund-reason"
                  placeholder="Approved damaged return / cancellation..."
                  value={refundReasonInput}
                  onChange={(e) => setRefundReasonInput(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRefundTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleConfirmRefund}
                >
                  Confirm Demo Refund
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
