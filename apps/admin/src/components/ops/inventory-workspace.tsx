"use client";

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
import { getAdminLocalizedText } from "@/lib/admin/helpers";
import { computeVariantAvailable } from "@/lib/admin-ops/helpers";
import type { AdminLedgerKind } from "@/lib/admin-ops/types";
import { useAdminState } from "@/components/shell/admin-state-provider";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

interface SelectedVariantTarget {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  stockOnHand: number;
  stockReserved: number;
  batches: {
    id: string;
    batchNumber: string;
    expiryDate: string;
    quantity: number;
    recalled?: boolean;
  }[];
}

export function InventoryWorkspace() {
  const { locale } = useAdminState();
  const { snapshot, setInventoryMode, mutateInventory } = useAdminOps();
  const { toast } = useToast();

  const [query, setQuery] = React.useState("");
  const [filterMode, setFilterMode] = React.useState<
    "all" | "low_stock" | "out_of_stock" | "expiring"
  >("all");
  const [scannerSampleOpen, setScannerSampleOpen] = React.useState(false);

  const [target, setTarget] = React.useState<SelectedVariantTarget | null>(
    null,
  );
  const [mutationKind, setMutationKind] =
    React.useState<AdminLedgerKind>("inward");
  const [quantityValue, setQuantityValue] = React.useState("5");
  const [reason, setReason] = React.useState("");
  const [batchNumber, setBatchNumber] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("2027-06-30");
  const [confirmStep, setConfirmStep] = React.useState(false);

  const flatVariants = React.useMemo(() => {
    const clean = query.trim().toLowerCase();
    const list: (SelectedVariantTarget & {
      barcode: string;
      lowStockThreshold: number;
    })[] = [];

    for (const product of snapshot.products) {
      if (product.status === "archived") continue;
      for (const variant of product.variants) {
        const available = computeVariantAvailable(
          variant.stockOnHand,
          variant.stockReserved,
        );
        const isLow = available > 0 && available <= variant.lowStockThreshold;
        const isOut = available === 0;
        const hasBatches = variant.batches.length > 0;

        if (filterMode === "low_stock" && !isLow) continue;
        if (filterMode === "out_of_stock" && !isOut) continue;
        if (filterMode === "expiring" && !hasBatches) continue;

        if (clean) {
          const hit =
            product.name.en.toLowerCase().includes(clean) ||
            variant.sku.toLowerCase().includes(clean) ||
            variant.barcode.toLowerCase().includes(clean);
          if (!hit) continue;
        }

        list.push({
          productId: product.id,
          productName: getAdminLocalizedText(product.name, locale),
          variantId: variant.id,
          variantLabel: variant.label,
          sku: variant.sku,
          barcode: variant.barcode,
          stockOnHand: variant.stockOnHand,
          stockReserved: variant.stockReserved,
          lowStockThreshold: variant.lowStockThreshold,
          batches: variant.batches,
        });
      }
    }
    return list;
  }, [snapshot.products, query, filterMode, locale]);

  const metrics = React.useMemo(() => {
    let totalVariants = 0;
    let lowCount = 0;
    let outCount = 0;
    let batchCount = 0;

    for (const p of snapshot.products) {
      if (p.status === "archived") continue;
      for (const v of p.variants) {
        totalVariants += 1;
        const avail = computeVariantAvailable(v.stockOnHand, v.stockReserved);
        if (avail === 0) outCount += 1;
        else if (avail <= v.lowStockThreshold) lowCount += 1;
        batchCount += v.batches.length;
      }
    }
    return { totalVariants, lowCount, outCount, batchCount };
  }, [snapshot.products]);

  const openAdjustModal = (item: SelectedVariantTarget) => {
    setTarget(item);
    setMutationKind("inward");
    setQuantityValue("5");
    setReason("");
    setBatchNumber(item.batches[0]?.batchNumber ?? "");
    setConfirmStep(false);
  };

  const handleSubmitMutation = () => {
    if (!target) return;
    const numeric = Number(quantityValue);
    const res = mutateInventory({
      productId: target.productId,
      variantId: target.variantId,
      kind: mutationKind,
      quantityDelta:
        mutationKind === "writeoff"
          ? -Math.abs(numeric)
          : mutationKind === "count"
            ? 0
            : numeric,
      newPhysicalCount: mutationKind === "count" ? numeric : undefined,
      reason,
      batchNumber: batchNumber.trim() || undefined,
      expiryDate: mutationKind === "inward" ? expiryDate : undefined,
    });

    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Stock update blocked" });
      setConfirmStep(false);
      return;
    }

    toast({
      variant: "success",
      title: "Stock updated and recorded in immutable ledger (Demo)",
    });
    setTarget(null);
    setConfirmStep(false);
  };

  const isExternalPos = snapshot.inventoryMode === "external_pos";

  return (
    <AdminOpsGuard itemId="inventory">
      <div className="space-y-4">
        {/* KPI Strip */}
        <section
          aria-label="Inventory overview"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs text-muted-foreground">
                Active Variants
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold tabular-nums">
              {metrics.totalVariants}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs text-muted-foreground">
                Low Stock
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold tabular-nums">
              {metrics.lowCount}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs text-muted-foreground">
                Out of Stock
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold text-destructive tabular-nums">
              {metrics.outCount}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs text-muted-foreground">
                Tracked Batches
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-bold tabular-nums">
              {metrics.batchCount}
            </CardContent>
          </Card>
        </section>

        {/* Inventory Mode & POS Authority Boundary */}
        <Alert variant={isExternalPos ? "warning" : "info"}>
          <AlertTitle className="flex flex-wrap items-center justify-between gap-2">
            <span>{snapshot.posAuthorityLabel}</span>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={!isExternalPos ? "primary" : "outline"}
                onClick={() => setInventoryMode("independent")}
              >
                Independent Mode (V1)
              </Button>
              <Button
                type="button"
                size="sm"
                variant={isExternalPos ? "primary" : "outline"}
                onClick={() => setInventoryMode("external_pos")}
              >
                External POS Mode (V2 Preview)
              </Button>
            </div>
          </AlertTitle>
          <AlertDescription className="text-xs">
            {isExternalPos
              ? "External POS is authoritative in this preview. Direct stock adjustments are locked to prevent split-brain stock conflicts; live GoFrugal sync connects in V2."
              : "Online-only grocery inventory is active. All stock inward, write-offs, recalls, and physical counts append immutable ledger entries."}
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="stock">
          <TabsList>
            <TabsTrigger value="stock">Variant Stock & Batches</TabsTrigger>
            <TabsTrigger value="ledger">
              Movement Ledger ({snapshot.ledger.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stock" className="space-y-4 pt-2">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-1 flex-wrap gap-2">
                    <div className="relative min-w-[220px] flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        aria-label="Search inventory by name, SKU, or barcode"
                        placeholder="Search name, SKU, barcode..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Select
                      value={filterMode}
                      onValueChange={(v) =>
                        setFilterMode(
                          v as
                            "all" | "low_stock" | "out_of_stock" | "expiring",
                        )
                      }
                    >
                      <SelectTrigger className="w-44">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Variants</SelectItem>
                        <SelectItem value="low_stock">Low Stock</SelectItem>
                        <SelectItem value="out_of_stock">
                          Out of Stock
                        </SelectItem>
                        <SelectItem value="expiring">
                          Batch / Expiry Tracked
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setScannerSampleOpen(true)}
                  >
                    Mobile Barcode Scan
                  </Button>
                </div>
              </CardHeader>

              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product / SKU / Barcode</TableHead>
                        <TableHead>On Hand</TableHead>
                        <TableHead>Reserved</TableHead>
                        <TableHead>Available</TableHead>
                        <TableHead>Batches & Expiry</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {flatVariants.map((item) => {
                        const available = computeVariantAvailable(
                          item.stockOnHand,
                          item.stockReserved,
                        );
                        return (
                          <TableRow key={item.variantId}>
                            <TableCell>
                              <p className="font-semibold">
                                {item.productName} ({item.variantLabel})
                              </p>
                              <p className="text-xs font-mono text-muted-foreground">
                                {item.sku} · {item.barcode}
                              </p>
                            </TableCell>
                            <TableCell className="tabular-nums font-medium">
                              {item.stockOnHand}
                            </TableCell>
                            <TableCell className="tabular-nums text-muted-foreground">
                              {item.stockReserved}
                            </TableCell>
                            <TableCell className="tabular-nums">
                              <Badge
                                variant={
                                  available === 0
                                    ? "error"
                                    : available <= item.lowStockThreshold
                                      ? "warning"
                                      : "success"
                                }
                              >
                                {available}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs">
                              {item.batches.length === 0 ? (
                                <span className="text-muted-foreground">
                                  No batch tracked
                                </span>
                              ) : (
                                <ul className="space-y-0.5">
                                  {item.batches.map((b) => (
                                    <li key={b.id} className="tabular-nums">
                                      <span className="font-mono">
                                        {b.batchNumber}
                                      </span>{" "}
                                      (Exp {b.expiryDate}, Qty {b.quantity})
                                      {b.recalled ? (
                                        <Badge variant="error" className="ml-1">
                                          Recalled
                                        </Badge>
                                      ) : null}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isExternalPos}
                                onClick={() => openAdjustModal(item)}
                              >
                                Adjust Stock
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

          <TabsContent value="ledger" className="pt-2">
            <Card>
              <CardHeader>
                <CardTitle>Immutable Inventory Ledger (Demo)</CardTitle>
                <CardDescription>
                  Historical stock movements cannot be edited or deleted.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Item</TableHead>
                        <TableHead>Delta</TableHead>
                        <TableHead>On Hand / Avail</TableHead>
                        <TableHead>Reason & Batch</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {snapshot.ledger.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="text-xs tabular-nums">
                            {entry.timestamp}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{entry.kind}</Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <p className="font-medium">
                              {getAdminLocalizedText(entry.productName, locale)}
                            </p>
                            <p className="text-muted-foreground">
                              {entry.variantLabel}
                            </p>
                          </TableCell>
                          <TableCell className="font-semibold tabular-nums">
                            {entry.delta > 0 ? `+${entry.delta}` : entry.delta}
                          </TableCell>
                          <TableCell className="text-xs tabular-nums">
                            {entry.resultingOnHand} / {entry.resultingAvailable}
                          </TableCell>
                          <TableCell className="text-xs">
                            <p>{entry.reason}</p>
                            {entry.batchNumber && (
                              <p className="font-mono text-muted-foreground">
                                {entry.batchNumber}
                                {entry.expiryDate
                                  ? ` · Exp ${entry.expiryDate}`
                                  : ""}
                              </p>
                            )}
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

        {/* Stock Adjustment Confirmation Dialog */}
        <Dialog
          open={target !== null}
          onOpenChange={(open) => {
            if (!open) {
              setTarget(null);
              setConfirmStep(false);
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Adjust Stock — {target?.productName} ({target?.sku})
              </DialogTitle>
              <DialogDescription>
                Current On Hand: {target?.stockOnHand} · Reserved:{" "}
                {target?.stockReserved}. Negative stock and dropping below
                reserved quantities are blocked.
              </DialogDescription>
            </DialogHeader>

            {target && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label>Movement Type</Label>
                  <Select
                    value={mutationKind}
                    onValueChange={(v) => {
                      setMutationKind(v as AdminLedgerKind);
                      setConfirmStep(false);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inward">Stock Inward (+)</SelectItem>
                      <SelectItem value="adjustment">
                        Manual Adjustment (+/-)
                      </SelectItem>
                      <SelectItem value="writeoff">
                        Damage / Expiry Write-Off (-)
                      </SelectItem>
                      <SelectItem value="count">
                        Physical Stock Count (=)
                      </SelectItem>
                      <SelectItem value="recall">
                        Product Batch Recall
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {mutationKind !== "recall" && (
                  <div className="space-y-1">
                    <Label htmlFor="inv-qty">
                      {mutationKind === "count"
                        ? "Counted Physical Quantity"
                        : mutationKind === "writeoff"
                          ? "Write-Off Quantity"
                          : "Quantity Delta"}
                    </Label>
                    <Input
                      id="inv-qty"
                      type="number"
                      value={quantityValue}
                      onChange={(e) => {
                        setQuantityValue(e.target.value);
                        setConfirmStep(false);
                      }}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="inv-batch">Batch Number (Optional)</Label>
                    <Input
                      id="inv-batch"
                      placeholder="BATCH-2026-..."
                      value={batchNumber}
                      onChange={(e) => setBatchNumber(e.target.value)}
                    />
                  </div>
                  {mutationKind === "inward" && (
                    <div className="space-y-1">
                      <Label htmlFor="inv-expiry">Expiry Date</Label>
                      <Input
                        id="inv-expiry"
                        type="date"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="inv-reason">Reason (Mandatory)</Label>
                  <Input
                    id="inv-reason"
                    placeholder="Supplier delivery / cycle count / damaged seal..."
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      setConfirmStep(false);
                    }}
                    required
                  />
                </div>

                {confirmStep && (
                  <Alert variant="warning">
                    <AlertDescription className="text-xs">
                      Confirm ledger mutation ({mutationKind}) for {target.sku}.
                      Ledger entries are immutable once recorded.
                    </AlertDescription>
                  </Alert>
                )}

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setTarget(null)}
                  >
                    Cancel
                  </Button>
                  {!confirmStep ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => {
                        if (!reason.trim()) {
                          toast({
                            variant: "error",
                            title: "Reason is required before continuing.",
                          });
                          return;
                        }
                        setConfirmStep(true);
                      }}
                    >
                      Review Adjustment
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleSubmitMutation}
                    >
                      Confirm & Post Ledger
                    </Button>
                  )}
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Mobile Barcode Scanner Foundation Dialog */}
        <Dialog open={scannerSampleOpen} onOpenChange={setScannerSampleOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Mobile Barcode Scanner Foundation</DialogTitle>
              <DialogDescription>
                Camera scanner hooks connect on mobile PWA in B5. Test manual or
                hardware scanner lookup below.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {["890100000103", "890100000108", "890100000101"].map(
                  (code) => (
                    <Button
                      key={code}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuery(code);
                        setScannerSampleOpen(false);
                        toast({
                          variant: "info",
                          title: `Scanned barcode ${code}`,
                        });
                      }}
                    >
                      Simulate Scan: {code}
                    </Button>
                  ),
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminOpsGuard>
  );
}
