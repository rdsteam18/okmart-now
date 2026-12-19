"use client";
import { useFeatures } from "@okmart/ui/features";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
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
  Pagination,
  Search,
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
import {
  formatAdminInrFromPaise,
  getAdminLocalizedText,
} from "@/lib/admin/helpers";
import { VALID_ORDER_TRANSITIONS } from "@/lib/admin-ops/helpers";
import type {
  AdminFulfillmentMethod,
  AdminOrderLifecycleStatus,
  AdminOrderRecord,
  AdminPaymentStatus,
  AdminRestockDecision,
  AdminReturnRequestRecord,
} from "@/lib/admin-ops/types";
import { useAdminState } from "@/components/shell/admin-state-provider";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

const PAGE_SIZE = 5;

const KANBAN_GROUPS: {
  id: string;
  label: string;
  statuses: AdminOrderLifecycleStatus[];
}[] = [
  {
    id: "new",
    label: "Placed / Payment Wait",
    statuses: ["placed", "awaiting_payment"],
  },
  {
    id: "prep",
    label: "Accepted & Picking",
    statuses: ["accepted", "picking"],
  },
  { id: "pack", label: "Packing & Ready", statuses: ["packing", "ready"] },
  {
    id: "done",
    label: "Dispatch / Completed",
    statuses: ["out_for_delivery", "delivered", "cancelled"],
  },
];

export function OrdersWorkspace() {
  const flags = useFeatures();
  const { locale } = useAdminState();
  const {
    snapshot,
    transitionOrder,
    updateOrderPickedBatch,
    updateWeightedActuals,
    updateSubstitutionStatus,
    decideReturnRequest,
  } = useAdminOps();
  const { toast } = useToast();

  const [viewMode, setViewMode] = React.useState<"list" | "kanban">("list");
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | AdminOrderLifecycleStatus
  >("all");
  const [paymentFilter, setPaymentFilter] = React.useState<
    "all" | AdminPaymentStatus
  >("all");
  const [fulfillmentFilter, setFulfillmentFilter] = React.useState<
    "all" | AdminFulfillmentMethod
  >("all");
  const [dateFilter, setDateFilter] = React.useState<
    "all" | "today" | "7d" | "30d"
  >("all");
  const [page, setPage] = React.useState(1);

  const [selectedOrderId, setSelectedOrderId] = React.useState<string | null>(
    null,
  );
  const [transitionNote, setTransitionNote] = React.useState("");
  const [packingSlipOpen, setPackingSlipOpen] = React.useState(false);

  const [weightInputMap, setWeightInputMap] = React.useState<
    Record<string, { grams: string; reason: string }>
  >({});

  const [reviewReturn, setReviewReturn] =
    React.useState<AdminReturnRequestRecord | null>(null);
  const [returnQty, setReturnQty] = React.useState("1");
  const [restockDecision, setRestockDecision] =
    React.useState<AdminRestockDecision>("do_not_restock_damaged_expired");
  const [returnNote, setReturnNote] = React.useState("");

  const filteredOrders = React.useMemo(() => {
    const clean = query.trim().toLowerCase();
    return snapshot.orders.filter((ord) => {
      if (statusFilter !== "all" && ord.status !== statusFilter) return false;
      if (paymentFilter !== "all" && ord.paymentStatus !== paymentFilter) {
        return false;
      }
      if (
        fulfillmentFilter !== "all" &&
        ord.fulfillmentMethod !== fulfillmentFilter
      ) {
        return false;
      }
      if (dateFilter !== "all" && ord.dateBucket !== dateFilter) return false;
      if (clean) {
        const hit =
          ord.reference.toLowerCase().includes(clean) ||
          ord.customerName.toLowerCase().includes(clean);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    snapshot.orders,
    query,
    statusFilter,
    paymentFilter,
    fulfillmentFilter,
    dateFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const selectedOrder: AdminOrderRecord | null = React.useMemo(
    () => snapshot.orders.find((o) => o.id === selectedOrderId) ?? null,
    [snapshot.orders, selectedOrderId],
  );

  const handleTransition = (nextStatus: AdminOrderLifecycleStatus) => {
    if (!selectedOrder) return;
    const res = transitionOrder(selectedOrder.id, nextStatus, transitionNote);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Invalid transition" });
      return;
    }
    setTransitionNote("");
    toast({
      variant: "success",
      title: `Order ${selectedOrder.reference} moved to ${nextStatus} (Demo)`,
    });
  };

  const handleDecideReturn = (decision: "approved" | "rejected") => {
    if (!reviewReturn) return;
    const res = decideReturnRequest({
      requestId: reviewReturn.id,
      decision,
      approvedQty: Number(returnQty) || 0,
      restockDecision,
      note: returnNote,
    });
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Review rejected" });
      return;
    }
    toast({
      variant: "success",
      title: `Request ${decision} in demo queue`,
    });
    setReviewReturn(null);
  };

  return (
    <AdminOpsGuard itemId="orders">
      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders">
            Orders ({filteredOrders.length})
          </TabsTrigger>
          <TabsTrigger value="returns">
            Cancellations, Returns & Replacements ({snapshot.returns.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4 pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Online Orders & Fulfillment</CardTitle>
                  <CardDescription>
                    Manual picking with optional batch tracking, weighted
                    actuals, and substitution review (no counter POS).
                  </CardDescription>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "list" ? "primary" : "outline"}
                    onClick={() => setViewMode("list")}
                  >
                    List View
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "kanban" ? "primary" : "outline"}
                    onClick={() => setViewMode("kanban")}
                  >
                    Kanban View
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label="Search order reference or customer"
                  placeholder="Search OKM-DEMO-1042..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(v) =>
                  setStatusFilter(v as "all" | AdminOrderLifecycleStatus)
                }
              >
                <SelectTrigger aria-label="Filter order status">
                  <SelectValue placeholder="Order Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Order Statuses</SelectItem>
                  {(
                    Object.keys(
                      VALID_ORDER_TRANSITIONS,
                    ) as AdminOrderLifecycleStatus[]
                  ).map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={paymentFilter}
                onValueChange={(v) =>
                  setPaymentFilter(v as "all" | AdminPaymentStatus)
                }
              >
                <SelectTrigger aria-label="Filter payment status">
                  <SelectValue placeholder="Payment Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payment Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="submitted_utr">Submitted UTR</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="khata_posted">Khata Posted</SelectItem>
                  <SelectItem value="partially_refunded">
                    Partially Refunded
                  </SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-1.5">
                <Select
                  value={fulfillmentFilter}
                  onValueChange={(v) =>
                    setFulfillmentFilter(v as "all" | AdminFulfillmentMethod)
                  }
                >
                  <SelectTrigger aria-label="Filter fulfillment method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="delivery">Delivery</SelectItem>
                    <SelectItem value="pickup">Pickup</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={dateFilter}
                  onValueChange={(v) =>
                    setDateFilter(v as "all" | "today" | "7d" | "30d")
                  }
                >
                  <SelectTrigger aria-label="Filter date range">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dates</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {viewMode === "list" ? (
            <Card>
              <CardContent className="p-0 sm:p-4">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Customer & Slot</TableHead>
                        <TableHead>Order Status</TableHead>
                        <TableHead>Payment Status</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pagedOrders.map((ord) => (
                        <TableRow key={ord.id}>
                          <TableCell>
                            <p className="font-semibold tabular-nums">
                              {ord.reference}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {ord.fulfillmentMethod} · {ord.items.length}{" "}
                              item(s)
                            </p>
                          </TableCell>
                          <TableCell className="text-xs">
                            <p className="font-medium">{ord.customerName}</p>
                            <p className="text-muted-foreground">
                              {ord.deliverySlot}
                            </p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{ord.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                ord.paymentStatus === "verified"
                                  ? "success"
                                  : ord.paymentStatus === "submitted_utr"
                                    ? "warning"
                                    : "outline"
                              }
                            >
                              {ord.paymentMethod.toUpperCase()} ·{" "}
                              {ord.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {formatAdminInrFromPaise(ord.totalPaise)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedOrderId(ord.id)}
                            >
                              Manage
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                  <span>
                    Page {safePage} of {totalPages}
                  </span>
                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {KANBAN_GROUPS.map((col) => {
                const colOrders = filteredOrders.filter((o) =>
                  col.statuses.includes(o.status),
                );
                return (
                  <Card key={col.id}>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center justify-between text-sm">
                        <span>{col.label}</span>
                        <Badge variant="secondary">{colOrders.length}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {colOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="space-y-1.5 rounded-lg border border-border p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold tabular-nums">
                              {ord.reference}
                            </span>
                            <span className="font-semibold tabular-nums">
                              {formatAdminInrFromPaise(ord.totalPaise)}
                            </span>
                          </div>
                          <p className="text-muted-foreground">
                            {ord.customerName} · {ord.status}
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => setSelectedOrderId(ord.id)}
                          >
                            Open Details
                          </Button>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Returns, Cancellations & Replacements Queue */}
        <TabsContent value="returns" className="pt-2">
          <Card>
            <CardHeader>
              <CardTitle>Cancellations, Returns & Replacements</CardTitle>
              <CardDescription>
                Approval, refund eligibility, and sellable restock decisions are
                kept strictly separate. Damaged/expired returns are never
                restocked automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type / Order</TableHead>
                      <TableHead>Item & Reason</TableHead>
                      <TableHead>Qty / Refund Cap</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Refund / Restock</TableHead>
                      <TableHead className="text-right">Review</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {snapshot.returns.map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="text-xs">
                          <Badge variant="outline">{req.kind}</Badge>
                          <p className="mt-1 font-semibold tabular-nums">
                            {req.orderReference}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs">
                          <p className="font-medium">{req.itemName}</p>
                          <p className="text-muted-foreground">{req.reason}</p>
                          {req.isDamagedOrExpired && (
                            <Badge variant="error" className="mt-1">
                              Damaged / Expired (No Restock)
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          Req {req.requestedQty} / Max {req.eligibleQty} ·{" "}
                          {formatAdminInrFromPaise(req.refundAmountPaise)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              req.status === "approved"
                                ? "success"
                                : req.status === "rejected"
                                  ? "error"
                                  : "warning"
                            }
                          >
                            {req.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          <p>Refund: {req.refundStatus}</p>
                          <p className="text-muted-foreground">
                            Restock: {req.restockDecision}
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReviewReturn(req);
                              setReturnQty(String(req.requestedQty));
                              setRestockDecision(
                                req.isDamagedOrExpired
                                  ? "do_not_restock_damaged_expired"
                                  : "restock",
                              );
                              setReturnNote("");
                            }}
                          >
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Details, Manual Picking, Weighted Actuals, Substitution Dialog */}
      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              <span>Order {selectedOrder?.reference}</span>
              {selectedOrder && <Badge>{selectedOrder.status}</Badge>}
              {selectedOrder && (
                <Badge variant="outline">
                  Payment: {selectedOrder.paymentStatus}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Historical price snapshots preserved; payment and order lifecycle
              remain independent.
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 text-xs sm:grid-cols-2">
                <div>
                  <p className="font-semibold">{selectedOrder.customerName}</p>
                  <p className="text-muted-foreground">
                    {selectedOrder.customerPhoneMasked}
                  </p>
                  <p className="mt-1">{selectedOrder.addressLine}</p>
                  {selectedOrder.deliveryInstructions && (
                    <p className="mt-1 italic text-muted-foreground">
                      Note: {selectedOrder.deliveryInstructions}
                    </p>
                  )}
                </div>
                <div className="space-y-1 sm:text-right">
                  <p>
                    Method: {selectedOrder.fulfillmentMethod} (
                    {selectedOrder.deliverySlot})
                  </p>
                  <p className="font-bold text-base tabular-nums">
                    Total: {formatAdminInrFromPaise(selectedOrder.totalPaise)}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPackingSlipOpen(true)}
                  >
                    Printable Packing Slip
                  </Button>
                  {flags.partners &&
                    selectedOrder.fulfillmentMethod === "delivery" &&
                    ["ready", "out_for_delivery"].includes(
                      selectedOrder.status,
                    ) && (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={
                            "/delivery?order=" +
                            encodeURIComponent(selectedOrder.reference)
                          }
                        >
                          Assign partner
                        </a>
                      </Button>
                    )}
                </div>
              </div>

              {/* Order Status Transition Actions */}
              <div className="space-y-2 rounded-lg border border-border p-3">
                <p className="text-xs font-semibold">
                  Order Transition Controls (Valid Workflow States)
                </p>
                <Input
                  placeholder="Optional timeline note for state transition..."
                  value={transitionNote}
                  onChange={(e) => setTransitionNote(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5">
                  {VALID_ORDER_TRANSITIONS[selectedOrder.status].length ===
                  0 ? (
                    <span className="text-xs text-muted-foreground">
                      Terminal state ({selectedOrder.status})
                    </span>
                  ) : (
                    VALID_ORDER_TRANSITIONS[selectedOrder.status].map(
                      (nextSt) => (
                        <Button
                          key={nextSt}
                          type="button"
                          size="sm"
                          variant={
                            nextSt === "cancelled" ? "destructive" : "outline"
                          }
                          onClick={() => handleTransition(nextSt)}
                        >
                          Move to {nextSt.replace(/_/g, " ")}
                        </Button>
                      ),
                    )
                  )}
                </div>
              </div>

              {/* Line Items + Optional Batch + Weighted Produce */}
              <div className="space-y-2">
                <p className="text-xs font-semibold">
                  Historical Snapshot Items & Manual Picking
                </p>
                {selectedOrder.items.map((item) => {
                  const weightDraft = weightInputMap[item.id] ?? {
                    grams: String(
                      item.actualGrams ?? item.estimatedGrams ?? 500,
                    ),
                    reason: item.weightAdjustmentReason ?? "",
                  };
                  const estimatedPaise = item.historicalUnitPricePaise;
                  const actualPaise =
                    item.saleType === "weighted" && item.estimatedGrams
                      ? Math.round(
                          (estimatedPaise *
                            (item.actualGrams ?? item.estimatedGrams)) /
                            item.estimatedGrams,
                        )
                      : estimatedPaise;

                  return (
                    <div
                      key={item.id}
                      className="space-y-2 rounded-lg border border-border p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">
                            {getAdminLocalizedText(item.historicalName, locale)}{" "}
                            ({item.historicalUnitLabel})
                          </p>
                          <p className="text-muted-foreground tabular-nums">
                            {item.sku} · Req {item.requestedQty} / Fulfilled{" "}
                            {item.fulfilledQty} · Snapshot{" "}
                            {formatAdminInrFromPaise(
                              item.historicalUnitPricePaise,
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Label
                            htmlFor={`batch-${item.id}`}
                            className="text-[11px]"
                          >
                            Optional Batch:
                          </Label>
                          <Input
                            id={`batch-${item.id}`}
                            className="h-8 w-36 text-xs"
                            placeholder="Optional batch"
                            value={item.pickedBatchNumber ?? ""}
                            onChange={(e) =>
                              updateOrderPickedBatch(
                                selectedOrder.id,
                                item.id,
                                e.target.value,
                              )
                            }
                          />
                        </div>
                      </div>

                      {item.saleType === "weighted" && (
                        <div className="space-y-2 rounded border border-border/70 bg-muted/20 p-2.5">
                          <p className="font-semibold">
                            Weighted Produce Adjustment (Est:{" "}
                            {item.estimatedGrams} g /{" "}
                            {formatAdminInrFromPaise(estimatedPaise)} → Actual:{" "}
                            {item.actualGrams ?? item.estimatedGrams} g /{" "}
                            {formatAdminInrFromPaise(actualPaise)})
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <Input
                              type="number"
                              aria-label="Actual packed grams"
                              className="h-8 w-24"
                              value={weightDraft.grams}
                              onChange={(e) =>
                                setWeightInputMap({
                                  ...weightInputMap,
                                  [item.id]: {
                                    ...weightDraft,
                                    grams: e.target.value,
                                  },
                                })
                              }
                            />
                            <Input
                              aria-label="Weight adjustment reason"
                              placeholder="Reason for weight delta..."
                              className="h-8 flex-1"
                              value={weightDraft.reason}
                              onChange={(e) =>
                                setWeightInputMap({
                                  ...weightInputMap,
                                  [item.id]: {
                                    ...weightDraft,
                                    reason: e.target.value,
                                  },
                                })
                              }
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const res = updateWeightedActuals(
                                  selectedOrder.id,
                                  item.id,
                                  Number(weightDraft.grams) || 0,
                                  weightDraft.reason,
                                );
                                if (!res.ok) {
                                  toast({
                                    variant: "error",
                                    title: res.error ?? "Invalid grams",
                                  });
                                } else {
                                  toast({
                                    variant: "success",
                                    title:
                                      "Updated packed weight preview (B4 handles final capture)",
                                  });
                                }
                              }}
                            >
                              Save Weight
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Substitution Proposal Section */}
              {selectedOrder.substitution && (
                <Alert variant="warning">
                  <AlertTitle>
                    Substitution Proposal (
                    {selectedOrder.substitution.customerApprovalStatus})
                  </AlertTitle>
                  <AlertDescription className="space-y-2 text-xs">
                    <span className="block">
                      Original: {selectedOrder.substitution.originalProductName}{" "}
                      → Proposed: {selectedOrder.substitution.proposedName} (
                      {selectedOrder.substitution.proposedQtyLabel}, Price Diff:{" "}
                      {formatAdminInrFromPaise(
                        selectedOrder.substitution.priceDiffPaise,
                      )}
                      )
                    </span>
                    <span className="block text-muted-foreground">
                      {selectedOrder.substitution.reason}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateSubstitutionStatus(
                            selectedOrder.id,
                            "approved",
                            "Customer confirmed substitution via phone/app preview",
                          )
                        }
                      >
                        Mark Customer Approved (Demo)
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateSubstitutionStatus(
                            selectedOrder.id,
                            "rejected",
                            "Customer declined substitution; omit item",
                          )
                        }
                      >
                        Mark Rejected (Demo)
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Order Timeline */}
              <div className="space-y-1.5 rounded-lg border border-border p-3 text-xs">
                <p className="font-semibold">Order Event Timeline</p>
                <ul className="space-y-1">
                  {selectedOrder.events.map((ev) => (
                    <li key={ev.id} className="flex justify-between gap-2">
                      <span>
                        <strong>{ev.status}</strong>: {ev.note} ({ev.actor})
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {ev.timestamp}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Printable Picking / Packing Slip Dialog */}
      <Dialog open={packingSlipOpen} onOpenChange={setPackingSlipOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Online Order Picking & Packing Slip</DialogTitle>
            <DialogDescription>
              ONLINE ORDER PACKING SLIP — NOT A TAX INVOICE (No counter POS)
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-2 rounded-lg border border-border p-4 text-xs">
              <p className="font-bold">Order: {selectedOrder.reference}</p>
              <p>
                Customer: {selectedOrder.customerName} (
                {selectedOrder.fulfillmentMethod})
              </p>
              <p>Address: {selectedOrder.addressLine}</p>
              <ul className="border-t border-border pt-2 space-y-1">
                {selectedOrder.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.historicalName.en} ({item.sku})
                      {item.pickedBatchNumber
                        ? ` [Batch ${item.pickedBatchNumber}]`
                        : ""}
                    </span>
                    <span className="tabular-nums">
                      Qty {item.fulfilledQty}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              Print Slip
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return / Cancellation Review Dialog */}
      <Dialog
        open={reviewReturn !== null}
        onOpenChange={(open) => {
          if (!open) setReviewReturn(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Review {reviewReturn?.kind} — {reviewReturn?.orderReference}
            </DialogTitle>
            <DialogDescription>
              Bounded eligible quantity (Max {reviewReturn?.eligibleQty}).
              Damaged or expired items cannot be restocked.
            </DialogDescription>
          </DialogHeader>
          {reviewReturn && (
            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <Label htmlFor="ret-qty">
                  Approved Quantity (Max {reviewReturn.eligibleQty})
                </Label>
                <Input
                  id="ret-qty"
                  type="number"
                  min={1}
                  max={reviewReturn.eligibleQty}
                  value={returnQty}
                  onChange={(e) => setReturnQty(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label>Restocking Decision</Label>
                <Select
                  value={restockDecision}
                  onValueChange={(v) =>
                    setRestockDecision(v as AdminRestockDecision)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="restock">
                      Restock Sellable Inventory
                    </SelectItem>
                    <SelectItem value="do_not_restock_damaged_expired">
                      Do Not Restock (Damaged / Expired)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="ret-note">Decision Note</Label>
                <Input
                  id="ret-note"
                  placeholder="Inspection summary..."
                  value={returnNote}
                  onChange={(e) => setReturnNote(e.target.value)}
                />
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => handleDecideReturn("rejected")}
                >
                  Reject Request
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => handleDecideReturn("approved")}
                >
                  Approve Request (Demo)
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}
