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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Download,
  Input,
  Label,
  Plus,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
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
import {
  buildReportData,
  exportReportToSafeCsv,
} from "@/lib/admin-config/helpers";
import type {
  AdminExpenseCategory,
  AdminReportTypeId,
  AdminSupplierRecord,
} from "@/lib/admin-config/types";
import { AdminOpsGuard } from "@/components/ops/admin-ops-guard";
import { useAdminOps } from "@/components/ops/admin-ops-provider";
import { useAdminConfig } from "./admin-config-provider";

export function SuppliersPurchasesWorkspace() {
  const { configSnapshot, saveSupplier, recordPurchase } = useAdminConfig();
  const { snapshot: opsSnapshot } = useAdminOps();
  const { toast } = useToast();

  const [editingSup, setEditingSup] =
    React.useState<AdminSupplierRecord | null>(null);
  const [purchaseOpen, setPurchaseOpen] = React.useState(false);

  const firstProduct = opsSnapshot.products[0];
  const firstVariant = firstProduct?.variants[0];

  const [supId, setSupId] = React.useState(
    configSnapshot.suppliers[0]?.id ?? "",
  );
  const [invoiceRef, setInvoiceRef] = React.useState("");
  const [variantId, setVariantId] = React.useState(firstVariant?.id ?? "");
  const [qty, setQty] = React.useState("10");
  const [unitCostPaise, setUnitCostPaise] = React.useState("2500");
  const [batchNo, setBatchNo] = React.useState("");
  const [expiryDate, setExpiryDate] = React.useState("2027-06-30");
  const [alsoInward, setAlsoInward] = React.useState(true);

  const handleRecordPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = configSnapshot.suppliers.find((s) => s.id === supId);
    const prod = opsSnapshot.products.find((p) =>
      p.variants.some((v) => v.id === variantId),
    );
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (!sup || !prod || !variant) {
      toast({
        variant: "error",
        title: "Select a valid supplier and variant.",
      });
      return;
    }

    const res = recordPurchase(
      {
        supplierId: sup.id,
        supplierName: sup.name,
        invoiceRef,
        purchaseDate: new Date().toISOString().slice(0, 10),
        productId: prod.id,
        variantId: variant.id,
        sku: variant.sku,
        productName: `${prod.name.en} (${variant.label})`,
        quantity: Number(qty) || 0,
        unitCostPaise: Number(unitCostPaise) || 0,
        batchNumber: batchNo.trim() || undefined,
        expiryDate: batchNo.trim() ? expiryDate : undefined,
      },
      alsoInward,
    );

    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Purchase entry failed" });
      return;
    }
    toast({
      variant: "success",
      title: alsoInward
        ? "Recorded purchase and posted stock inward to ledger (Demo)"
        : "Recorded purchase entry (Demo)",
    });
    setPurchaseOpen(false);
    setInvoiceRef("");
  };

  return (
    <AdminOpsGuard itemId="suppliers">
      <Tabs defaultValue="purchases">
        <TabsList>
          <TabsTrigger value="purchases">
            Purchase Entries ({configSnapshot.purchases.length})
          </TabsTrigger>
          <TabsTrigger value="suppliers">
            Suppliers ({configSnapshot.suppliers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="purchases" className="pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Purchase Entries & Stock Inward</CardTitle>
                  <CardDescription>
                    Prevents duplicate invoice inwarding; posts consistent
                    batches to the Inventory Ledger (advanced POs are V2).
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => setPurchaseOpen(true)}
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Record Purchase
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice / Date</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Item / Batch</TableHead>
                      <TableHead>Qty / Unit Cost</TableHead>
                      <TableHead>Stock Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {configSnapshot.purchases.map((pur) => (
                      <TableRow key={pur.id}>
                        <TableCell className="text-xs tabular-nums">
                          <p className="font-semibold">{pur.invoiceRef}</p>
                          <p className="text-muted-foreground">
                            {pur.purchaseDate}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs">
                          {pur.supplierName}
                        </TableCell>
                        <TableCell className="text-xs">
                          <p className="font-medium">{pur.productName}</p>
                          {pur.batchNumber && (
                            <p className="font-mono text-muted-foreground">
                              {pur.batchNumber}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          {pur.quantity} ×{" "}
                          {formatAdminInrFromPaise(pur.unitCostPaise)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={pur.stockInwarded ? "success" : "outline"}
                          >
                            {pur.stockInwarded ? "Inwarded" : "Logged Only"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers" className="pt-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Supplier Directory</CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditingSup({
                      id: `sup-${Date.now()}`,
                      name: "",
                      contactMasked: "",
                      city: "",
                      status: "active",
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Add Supplier
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {configSnapshot.suppliers.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-muted-foreground">
                      {s.city} · {s.contactMasked}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={s.status === "active" ? "success" : "outline"}
                    >
                      {s.status}
                    </Badge>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingSup(s)}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Purchase Entry (Demo)</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRecordPurchase} className="space-y-3 text-sm">
            <div className="space-y-1">
              <Label>Supplier</Label>
              <Select value={supId} onValueChange={setSupId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {configSnapshot.suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="pur-inv">Supplier Invoice Ref</Label>
              <Input
                id="pur-inv"
                value={invoiceRef}
                onChange={(e) => setInvoiceRef(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Variant</Label>
              <Select value={variantId} onValueChange={setVariantId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {opsSnapshot.products.flatMap((p) =>
                    p.variants.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {p.name.en} — {v.label} ({v.sku})
                      </SelectItem>
                    )),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="pur-qty">Quantity</Label>
                <Input
                  id="pur-qty"
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pur-cost">Unit Cost (Paise)</Label>
                <Input
                  id="pur-cost"
                  type="number"
                  min={1}
                  value={unitCostPaise}
                  onChange={(e) => setUnitCostPaise(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="pur-batch">Batch (Optional)</Label>
                <Input
                  id="pur-batch"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="pur-exp">Expiry (If Batched)</Label>
                <Input
                  id="pur-exp"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <Switch checked={alsoInward} onCheckedChange={setAlsoInward} />
              <span>Post Stock Inward to Inventory Ledger</span>
            </label>
            <DialogFooter>
              <Button type="submit" variant="primary">
                Save Purchase
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingSup !== null}
        onOpenChange={(o) => {
          if (!o) setEditingSup(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Supplier</DialogTitle>
          </DialogHeader>
          {editingSup && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = saveSupplier(editingSup);
                if (!res.ok) {
                  toast({ variant: "error", title: res.error ?? "Failed" });
                  return;
                }
                setEditingSup(null);
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <Label htmlFor="sup-name">Supplier Name</Label>
                <Input
                  id="sup-name"
                  value={editingSup.name}
                  onChange={(e) =>
                    setEditingSup({ ...editingSup, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sup-city">City / Yard</Label>
                <Input
                  id="sup-city"
                  value={editingSup.city}
                  onChange={(e) =>
                    setEditingSup({ ...editingSup, city: e.target.value })
                  }
                />
              </div>
              <DialogFooter>
                <Button type="submit" variant="primary">
                  Save Supplier
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}

export function ExpensesWorkspace() {
  const { configSnapshot, saveExpense } = useAdminConfig();
  const { toast } = useToast();

  const [catFilter, setCatFilter] = React.useState<
    "all" | AdminExpenseCategory
  >("all");
  const [openAdd, setOpenAdd] = React.useState(false);
  const [category, setCategory] =
    React.useState<AdminExpenseCategory>("packaging");
  const [amountPaise, setAmountPaise] = React.useState("15000");
  const [desc, setDesc] = React.useState("");

  const visible = React.useMemo(
    () =>
      configSnapshot.expenses.filter((e) =>
        catFilter === "all" ? true : e.category === catFilter,
      ),
    [configSnapshot.expenses, catFilter],
  );

  const totalPaise = visible.reduce(
    (s, e) => (e.status !== "voided" ? s + e.amountPaise : s),
    0,
  );

  return (
    <AdminOpsGuard itemId="expenses">
      <div className="space-y-4">
        <Alert variant="info">
          <AlertDescription className="text-xs">
            Lightweight operational expense tracking only (distinct from
            statutory accounting or counter register software).
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  Operational Expenses — {formatAdminInrFromPaise(totalPaise)}
                </CardTitle>
                <CardDescription>
                  Tracked in integer paise by operational category.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Select
                  value={catFilter}
                  onValueChange={(v) =>
                    setCatFilter(v as "all" | AdminExpenseCategory)
                  }
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="packaging">Packaging</SelectItem>
                    <SelectItem value="delivery_fuel">Delivery Fuel</SelectItem>
                    <SelectItem value="utilities">Utilities</SelectItem>
                    <SelectItem value="rent">Rent</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="misc">Misc</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => setOpenAdd(true)}
                >
                  <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                  Add Expense
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((exp) => (
                    <TableRow key={exp.id}>
                      <TableCell className="text-xs tabular-nums">
                        {exp.date}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{exp.category}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {exp.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{exp.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatAdminInrFromPaise(exp.amountPaise)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={openAdd} onOpenChange={setOpenAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Operational Expense (Demo)</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = saveExpense({
                id: `exp-${Date.now()}`,
                category,
                amountPaise: Number(amountPaise) || 0,
                date: new Date().toISOString().slice(0, 10),
                description: desc,
                status: "recorded",
              });
              if (!res.ok) {
                toast({
                  variant: "error",
                  title: res.error ?? "Invalid expense",
                });
                return;
              }
              setDesc("");
              setOpenAdd(false);
              toast({ variant: "success", title: "Recorded expense (Demo)" });
            }}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as AdminExpenseCategory)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="packaging">Packaging</SelectItem>
                  <SelectItem value="delivery_fuel">Delivery Fuel</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="misc">Misc</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="exp-paise">Amount (Paise)</Label>
              <Input
                id="exp-paise"
                type="number"
                min={100}
                value={amountPaise}
                onChange={(e) => setAmountPaise(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="exp-desc">Description</Label>
              <Input
                id="exp-desc"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="submit" variant="primary">
                Save Expense
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminOpsGuard>
  );
}

const REPORT_LABELS: { id: AdminReportTypeId; label: string }[] = [
  { id: "sales", label: "Sales Report" },
  { id: "orders", label: "Order Report" },
  { id: "product_perf", label: "Product Performance" },
  { id: "category_perf", label: "Category Performance" },
  { id: "inventory", label: "Inventory Stock Report" },
  { id: "low_stock", label: "Low-Stock Report" },
  { id: "expiry", label: "Batch Expiry Report" },
  { id: "stock_movements", label: "Stock Movements" },
  { id: "payment_reconciliation", label: "Payment Reconciliation" },
  { id: "refunds", label: "Refund Report" },
  { id: "khata_balances", label: "Khata Outstanding Balances" },
  { id: "khata_transactions", label: "Khata Transaction Report" },
  { id: "purchases", label: "Purchase Report" },
  { id: "expenses", label: "Expense Summary" },
  { id: "gst_summary", label: "GST Configuration Summary" },
];

export function ReportsWorkspace() {
  const { configSnapshot } = useAdminConfig();
  const { snapshot: opsSnapshot } = useAdminOps();
  const { toast } = useToast();

  const [reportId, setReportId] = React.useState<AdminReportTypeId>("sales");

  const report = React.useMemo(
    () => buildReportData(reportId, opsSnapshot, configSnapshot),
    [reportId, opsSnapshot, configSnapshot],
  );

  const handleExportCsv = () => {
    const csv = exportReportToSafeCsv(report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `okmart-report-${reportId}-safe.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ variant: "info", title: `Exported safe CSV for ${report.title}` });
  };

  return (
    <AdminOpsGuard itemId="reports">
      <div className="space-y-4">
        <Alert variant="info">
          <AlertDescription className="text-xs">
            Derived strictly from unified synthetic demo datasets. Native
            `.xlsx` workbook export remains open/deferred; formula-safe CSV and
            printable PDF report views are active.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <CardTitle>{report.title}</CardTitle>
                <CardDescription>{report.summaryText}</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={reportId}
                  onValueChange={(v) => setReportId(v as AdminReportTypeId)}
                >
                  <SelectTrigger
                    aria-label="Select report type"
                    className="w-64"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REPORT_LABELS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleExportCsv}
                >
                  <Download className="mr-1 h-4 w-4" aria-hidden="true" />
                  Export CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                >
                  Print / PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {report.columns.map((col) => (
                      <TableHead key={col}>{col}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.rows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={report.columns.length}
                        className="text-center text-xs text-muted-foreground"
                      >
                        No synthetic records matching this report view.
                      </TableCell>
                    </TableRow>
                  ) : (
                    report.rows.map((row, rIdx) => (
                      <TableRow key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <TableCell
                            key={cIdx}
                            className="text-xs tabular-nums"
                          >
                            {cell}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminOpsGuard>
  );
}
