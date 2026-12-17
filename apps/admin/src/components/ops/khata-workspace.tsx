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
import { computeKhataAvailablePaise } from "@/lib/admin-ops/helpers";
import type { AdminKhataAccountRecord } from "@/lib/admin-ops/types";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

export function KhataWorkspace() {
  const {
    snapshot,
    updateKhataStatus,
    updateKhataLimit,
    recordKhataRepayment,
  } = useAdminOps();
  const { toast } = useToast();

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [limitPaiseInput, setLimitPaiseInput] = React.useState("");
  const [repaymentPaiseInput, setRepaymentPaiseInput] = React.useState("");
  const [repaymentNote, setRepaymentNote] = React.useState("");

  const selected: AdminKhataAccountRecord | null = React.useMemo(
    () => snapshot.khataAccounts.find((k) => k.id === selectedId) ?? null,
    [snapshot.khataAccounts, selectedId],
  );

  const pendingApprovals = snapshot.khataAccounts.filter(
    (k) => k.status === "pending_approval",
  );

  const openAccountModal = (acc: AdminKhataAccountRecord) => {
    setSelectedId(acc.id);
    setLimitPaiseInput(String(acc.creditLimitPaise));
    setRepaymentPaiseInput(
      String(acc.outstandingPaise > 0 ? acc.outstandingPaise : 0),
    );
    setRepaymentNote("");
  };

  return (
    <AdminOpsGuard itemId="khata">
      <Tabs defaultValue="accounts">
        <TabsList>
          <TabsTrigger value="accounts">
            Credit Accounts ({snapshot.khataAccounts.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending Approvals ({pendingApprovals.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="pt-2">
          <Card>
            <CardHeader>
              <CardTitle>Khata Credit & Ledger Administration</CardTitle>
              <CardDescription>
                Consistent demo credit limits and immutable ledger transactions
                in integer paise. Financial changes require confirmation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Status & Due Date</TableHead>
                      <TableHead>Credit Limit</TableHead>
                      <TableHead>Outstanding</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead className="text-right">Manage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {snapshot.khataAccounts.map((acc) => {
                      const avail = computeKhataAvailablePaise(
                        acc.creditLimitPaise,
                        acc.outstandingPaise,
                      );
                      return (
                        <TableRow key={acc.id}>
                          <TableCell className="font-semibold">
                            {acc.customerName}
                          </TableCell>
                          <TableCell className="text-xs">
                            <Badge
                              variant={
                                acc.status === "active"
                                  ? "success"
                                  : acc.status === "pending_approval"
                                    ? "warning"
                                    : "error"
                              }
                            >
                              {acc.status}
                            </Badge>
                            <p className="mt-0.5 text-muted-foreground tabular-nums">
                              Due: {acc.dueDate}
                            </p>
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatAdminInrFromPaise(acc.creditLimitPaise)}
                          </TableCell>
                          <TableCell className="font-semibold tabular-nums">
                            {formatAdminInrFromPaise(acc.outstandingPaise)}
                          </TableCell>
                          <TableCell className="tabular-nums text-primary font-semibold">
                            {formatAdminInrFromPaise(avail)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openAccountModal(acc)}
                            >
                              Ledger & Controls
                            </Button>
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

        <TabsContent value="pending" className="pt-2">
          <Card>
            <CardHeader>
              <CardTitle>Pending Credit Applications</CardTitle>
              <CardDescription>
                Approve or reject customer Khata credit onboarding requests.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingApprovals.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No pending Khata applications.
                </p>
              ) : (
                pendingApprovals.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {acc.customerName}
                      </p>
                      <p className="text-muted-foreground tabular-nums">
                        Requested Limit:{" "}
                        {formatAdminInrFromPaise(acc.creditLimitPaise)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          updateKhataStatus(acc.id, "rejected");
                          toast({
                            variant: "info",
                            title: `Rejected ${acc.customerName} application (Demo)`,
                          });
                        }}
                      >
                        Reject
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          updateKhataStatus(acc.id, "active");
                          toast({
                            variant: "success",
                            title: `Approved Khata credit for ${acc.customerName} (Demo)`,
                          });
                        }}
                      >
                        Approve Credit
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Khata Ledger, Limit Adjustment & Repayment Dialog */}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Khata Account — {selected?.customerName}</DialogTitle>
            <DialogDescription>
              Historical credit charges and repayments are immutable and never
              deleted.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2 rounded-lg border border-border p-3 tabular-nums">
                <div>
                  <p className="text-muted-foreground">Limit</p>
                  <p className="text-sm font-bold">
                    {formatAdminInrFromPaise(selected.creditLimitPaise)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Outstanding</p>
                  <p className="text-sm font-bold">
                    {formatAdminInrFromPaise(selected.outstandingPaise)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Available</p>
                  <p className="text-sm font-bold text-primary">
                    {formatAdminInrFromPaise(
                      computeKhataAvailablePaise(
                        selected.creditLimitPaise,
                        selected.outstandingPaise,
                      ),
                    )}
                  </p>
                </div>
              </div>

              {/* Edit Limit */}
              <div className="space-y-2 rounded-lg border border-border p-3">
                <Label htmlFor="khata-limit-paise">
                  Update Credit Limit (Paise)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="khata-limit-paise"
                    type="number"
                    value={limitPaiseInput}
                    onChange={(e) => setLimitPaiseInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const res = updateKhataLimit(
                        selected.id,
                        Number(limitPaiseInput) || 0,
                      );
                      if (!res.ok) {
                        toast({
                          variant: "error",
                          title: res.error ?? "Invalid limit",
                        });
                      } else {
                        toast({
                          variant: "success",
                          title: "Confirmed credit limit update (Demo)",
                        });
                      }
                    }}
                  >
                    Confirm Limit
                  </Button>
                </div>
              </div>

              {/* Verify Repayment */}
              <div className="space-y-2 rounded-lg border border-border p-3">
                <Label htmlFor="khata-repay-paise">
                  Verify Repayment Amount (Paise)
                </Label>
                <div className="flex flex-wrap gap-2">
                  <Input
                    id="khata-repay-paise"
                    type="number"
                    className="w-36"
                    value={repaymentPaiseInput}
                    onChange={(e) => setRepaymentPaiseInput(e.target.value)}
                  />
                  <Input
                    placeholder="Repayment reference / note..."
                    className="flex-1"
                    value={repaymentNote}
                    onChange={(e) => setRepaymentNote(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      const res = recordKhataRepayment(
                        selected.id,
                        Number(repaymentPaiseInput) || 0,
                        repaymentNote,
                      );
                      if (!res.ok) {
                        toast({
                          variant: "error",
                          title: res.error ?? "Repayment failed",
                        });
                      } else {
                        setRepaymentNote("");
                        toast({
                          variant: "success",
                          title: "Verified demo Khata repayment",
                        });
                      }
                    }}
                  >
                    Confirm Repayment
                  </Button>
                </div>
              </div>

              <Alert variant="info">
                <AlertDescription className="text-xs">
                  No real customer debt or live financial ledger settlements
                  occur here until B4 connects Neon transactions.
                </AlertDescription>
              </Alert>

              {/* Immutable Ledger History */}
              <div className="space-y-1.5">
                <p className="font-semibold">
                  Immutable Transaction & Adjustment History
                </p>
                <ul className="space-y-1 rounded-lg border border-border p-2.5">
                  {selected.transactions.length === 0 ? (
                    <li className="text-muted-foreground">
                      No transactions yet.
                    </li>
                  ) : (
                    selected.transactions.map((tx) => (
                      <li
                        key={tx.id}
                        className="flex justify-between border-b border-border/40 pb-1 last:border-b-0"
                      >
                        <span>
                          <strong>{tx.kind}</strong> · {tx.note} ({tx.timestamp}
                          )
                        </span>
                        <span className="font-semibold tabular-nums">
                          {tx.amountPaise < 0 ? "-" : "+"}
                          {formatAdminInrFromPaise(Math.abs(tx.amountPaise))}
                        </span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  size="sm"
                  variant={
                    selected.status === "suspended" ? "primary" : "destructive"
                  }
                  onClick={() =>
                    updateKhataStatus(
                      selected.id,
                      selected.status === "suspended" ? "active" : "suspended",
                    )
                  }
                >
                  {selected.status === "suspended"
                    ? "Reactivate Credit Account"
                    : "Suspend Credit Account"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
