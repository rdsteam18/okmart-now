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
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Download,
  EmptyState,
  Eye,
  FileText,
  Input,
  Label,
  Pagination,
  Plus,
  Search,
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
  Textarea,
  useToast,
} from "@okmart/ui";
import {
  formatAdminInrFromPaise,
  getAdminLocalizedText,
} from "@/lib/admin/helpers";
import {
  computeVariantAvailable,
  exportProductsToSafeCsv,
  isValidAdminImageUrl,
  MAX_BULK_FILE_BYTES,
  MAX_BULK_IMPORT_ROWS,
  normalizeAdminSlug,
  parseCsvToMappedRecords,
  validateBulkCatalogRows,
} from "@/lib/admin-ops/helpers";
import type {
  AdminProductRecord,
  AdminProductStatus,
  AdminSaleType,
  AdminVariantRecord,
  BulkImportValidationSummary,
} from "@/lib/admin-ops/types";
import { useAdminState } from "@/components/shell/admin-state-provider";
import { AdminOpsGuard } from "./admin-ops-guard";
import { useAdminOps } from "./admin-ops-provider";

const PAGE_SIZE = 5;

function createBlankProduct(
  defaultCategoryId: string,
  defaultBrandId?: string,
): AdminProductRecord {
  const stamp = String(Date.now()).slice(-5);
  return {
    id: `p-new-${stamp}`,
    slug: `new-product-${stamp}`,
    name: { en: "", hi: "" },
    description: { en: "", hi: "" },
    categoryId: defaultCategoryId,
    brandId: defaultBrandId,
    status: "draft",
    saleType: "packaged",
    hsnCode: "",
    gstRatePercent: 0,
    images: [],
    details: { returnEligible: true },
    seo: {},
    referencedInOrders: false,
    variants: [
      {
        id: `v-new-${stamp}`,
        sku: `OKM-NEW-${stamp}`,
        barcode: `8901999${stamp}`,
        label: "Standard Pack",
        unitLabel: "1 unit",
        mrpPaise: 10000,
        sellingPricePaise: 9500,
        stockOnHand: 0,
        stockReserved: 0,
        lowStockThreshold: 5,
        batches: [],
      },
    ],
  };
}

export function ProductsWorkspace() {
  const { locale } = useAdminState();
  const {
    snapshot,
    saveProduct,
    duplicateProduct,
    bulkUpdateProductStatus,
    applyBulkImportRows,
    applySpreadsheetPriceEdits,
  } = useAdminOps();
  const { toast } = useToast();

  const [query, setQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [brandFilter, setBrandFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | AdminProductStatus
  >("all");
  const [availabilityFilter, setAvailabilityFilter] = React.useState<
    "all" | "in_stock" | "low_stock" | "out_of_stock"
  >("all");
  const [sortBy, setSortBy] = React.useState<
    "name_asc" | "price_asc" | "price_desc" | "stock_asc"
  >("name_asc");
  const [page, setPage] = React.useState(1);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  const [editingProduct, setEditingProduct] =
    React.useState<AdminProductRecord | null>(null);
  const [imageUrlDraft, setImageUrlDraft] = React.useState("");
  const [previewProduct, setPreviewProduct] =
    React.useState<AdminProductRecord | null>(null);

  const [bulkModalOpen, setBulkModalOpen] = React.useState(false);
  const [csvText, setCsvText] = React.useState(
    "sku,name_en,category_slug,brand_slug,mrp_paise,selling_price_paise,stock_on_hand\nOKM-DEMO-901,Organic Jaggery Powder,grocery-staples,harvestgold-demo,9500,8500,15",
  );
  const [columnMap, setColumnMap] = React.useState({
    sku: "sku",
    nameEn: "name_en",
    categorySlug: "category_slug",
    brandSlug: "brand_slug",
    mrpPaise: "mrp_paise",
    sellingPricePaise: "selling_price_paise",
    stockOnHand: "stock_on_hand",
  });
  const [importSummary, setImportSummary] =
    React.useState<BulkImportValidationSummary | null>(null);

  const [spreadsheetOpen, setSpreadsheetOpen] = React.useState(false);
  const [priceEdits, setPriceEdits] = React.useState<
    Record<string, { mrpPaise: number; sellingPricePaise: number }>
  >({});

  const catMap = React.useMemo(
    () => new Map(snapshot.categories.map((c) => [c.id, c])),
    [snapshot.categories],
  );
  const brandMap = React.useMemo(
    () => new Map(snapshot.brands.map((b) => [b.id, b])),
    [snapshot.brands],
  );

  const filteredProducts = React.useMemo(() => {
    const clean = query.trim().toLowerCase();
    const list = snapshot.products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) {
        return false;
      }
      if (brandFilter !== "all" && p.brandId !== brandFilter) {
        return false;
      }
      if (statusFilter !== "all" && p.status !== statusFilter) {
        return false;
      }

      const totalAvail = p.variants.reduce(
        (sum, v) =>
          sum + computeVariantAvailable(v.stockOnHand, v.stockReserved),
        0,
      );
      const anyLow = p.variants.some((v) => {
        const avail = computeVariantAvailable(v.stockOnHand, v.stockReserved);
        return avail > 0 && avail <= v.lowStockThreshold;
      });

      if (availabilityFilter === "in_stock" && totalAvail <= 0) return false;
      if (availabilityFilter === "out_of_stock" && totalAvail > 0) return false;
      if (availabilityFilter === "low_stock" && !anyLow) return false;

      if (!clean) return true;
      const matchesName =
        p.name.en.toLowerCase().includes(clean) ||
        p.name.hi.toLowerCase().includes(clean);
      const matchesVariant = p.variants.some(
        (v) =>
          v.sku.toLowerCase().includes(clean) ||
          v.barcode.toLowerCase().includes(clean),
      );
      return matchesName || matchesVariant;
    });

    const sorted = [...list].sort((a, b) => {
      const aPrice = a.variants[0]?.sellingPricePaise ?? 0;
      const bPrice = b.variants[0]?.sellingPricePaise ?? 0;
      const aStock = a.variants.reduce((s, v) => s + v.stockOnHand, 0);
      const bStock = b.variants.reduce((s, v) => s + v.stockOnHand, 0);
      switch (sortBy) {
        case "price_asc":
          return aPrice - bPrice;
        case "price_desc":
          return bPrice - aPrice;
        case "stock_asc":
          return aStock - bStock;
        default:
          return a.name.en.localeCompare(b.name.en);
      }
    });

    return sorted;
  }, [
    snapshot.products,
    query,
    categoryFilter,
    brandFilter,
    statusFilter,
    availabilityFilter,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const toggleSelect = (productId: string) => {
    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleBulkStatus = (status: AdminProductStatus) => {
    const res = bulkUpdateProductStatus(selectedIds, status);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Bulk update failed" });
      return;
    }
    toast({
      variant: "success",
      title: `Updated ${selectedIds.length} product(s) to ${status} (Demo)`,
    });
    setSelectedIds([]);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.en.trim()) {
      toast({
        variant: "error",
        title: "English product name is required.",
      });
      return;
    }
    const normalized: AdminProductRecord = {
      ...editingProduct,
      slug: normalizeAdminSlug(editingProduct.slug || editingProduct.name.en),
    };
    const res = saveProduct(normalized);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Save failed" });
      return;
    }
    toast({ variant: "success", title: "Product saved in demo session" });
    setEditingProduct(null);
  };

  const handleExportCsv = () => {
    const csv = exportProductsToSafeCsv(
      snapshot.products,
      snapshot.categories,
      snapshot.brands,
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "okmart-demo-products-safe.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    toast({
      variant: "info",
      title: "Exported formula-injection-safe CSV",
    });
  };

  const handleDownloadTemplate = () => {
    const template =
      "sku,name_en,category_slug,brand_slug,mrp_paise,selling_price_paise,stock_on_hand\nOKM-SAMPLE-01,Sample Product,grocery-staples,harvestgold-demo,10000,9000,25";
    const blob = new Blob([template], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "okmart-catalog-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BULK_FILE_BYTES) {
      toast({
        variant: "error",
        title: "File exceeds 1 MiB demo import size limit.",
      });
      return;
    }
    const text = await file.text();
    setCsvText(text);
    setImportSummary(null);
  };

  const handlePreviewCsvImport = () => {
    const parsed = parseCsvToMappedRecords(csvText, MAX_BULK_IMPORT_ROWS);
    const summary = validateBulkCatalogRows({
      records: parsed.records,
      columnMap,
      existingProducts: snapshot.products,
      categories: snapshot.categories,
      brands: snapshot.brands,
      truncatedByLimit: parsed.truncated,
    });
    setImportSummary(summary);
  };

  const handleConfirmCsvImport = () => {
    if (!importSummary) return;
    const res = applyBulkImportRows(importSummary.rows);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Import failed" });
      return;
    }
    toast({
      variant: "success",
      title: `Imported ${importSummary.validRows} draft product(s) (Demo)`,
    });
    setBulkModalOpen(false);
    setImportSummary(null);
  };

  const openSpreadsheetEditor = () => {
    const initial: Record<
      string,
      { mrpPaise: number; sellingPricePaise: number }
    > = {};
    for (const product of snapshot.products) {
      for (const variant of product.variants) {
        initial[variant.id] = {
          mrpPaise: variant.mrpPaise,
          sellingPricePaise: variant.sellingPricePaise,
        };
      }
    }
    setPriceEdits(initial);
    setSpreadsheetOpen(true);
  };

  const handleSaveSpreadsheetEdits = () => {
    const updates: {
      productId: string;
      variantId: string;
      mrpPaise: number;
      sellingPricePaise: number;
    }[] = [];

    for (const product of snapshot.products) {
      for (const variant of product.variants) {
        const edited = priceEdits[variant.id];
        if (edited) {
          updates.push({
            productId: product.id,
            variantId: variant.id,
            mrpPaise: edited.mrpPaise,
            sellingPricePaise: edited.sellingPricePaise,
          });
        }
      }
    }

    const res = applySpreadsheetPriceEdits(updates);
    if (!res.ok) {
      toast({ variant: "error", title: res.error ?? "Price update failed" });
      return;
    }
    toast({
      variant: "success",
      title: "Applied spreadsheet bulk price edits (Demo)",
    });
    setSpreadsheetOpen(false);
  };

  const parsedHeaders = React.useMemo(
    () => parseCsvToMappedRecords(csvText, 1).headers,
    [csvText],
  );

  return (
    <AdminOpsGuard itemId="products">
      <div className="space-y-4">
        {/* Top Action Toolbar */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {locale === "hi" ? "उत्पाद कैटलॉग" : "Product Catalog"}
                </CardTitle>
                <CardDescription>
                  {locale === "hi"
                    ? "नाम, SKU या बारकोड से खोजें; 7-टैब एडिटर और बल्क CSV।"
                    : "Search by name, SKU, or barcode; manage variants, media, tax, and bulk CSV."}
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openSpreadsheetEditor}
                >
                  {locale === "hi" ? "शीट संपादन" : "Spreadsheet Edit"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setImportSummary(null);
                    setBulkModalOpen(true);
                  }}
                >
                  <FileText className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {locale === "hi" ? "CSV / Excel बल्क" : "Bulk CSV / Excel"}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setEditingProduct(
                      createBlankProduct(
                        snapshot.categories[0]?.id ?? "cat-produce",
                        snapshot.brands[0]?.id,
                      ),
                    )
                  }
                >
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {locale === "hi" ? "नया उत्पाद" : "Add Product"}
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label="Search products by name, SKU, or barcode"
                  placeholder="Search name, SKU, barcode..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>

              <Select
                value={categoryFilter}
                onValueChange={(v) => {
                  setCategoryFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter by category">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {snapshot.categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {getAdminLocalizedText(cat.name, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v as "all" | AdminProductStatus);
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter by status">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={availabilityFilter}
                onValueChange={(v) => {
                  setAvailabilityFilter(
                    v as "all" | "in_stock" | "low_stock" | "out_of_stock",
                  );
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter by stock availability">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Availability</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={brandFilter}
                  onValueChange={(v) => {
                    setBrandFilter(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by brand" className="w-44">
                    <SelectValue placeholder="Brand" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Brands</SelectItem>
                    {snapshot.brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={sortBy}
                  onValueChange={(v) =>
                    setSortBy(
                      v as
                        "name_asc" | "price_asc" | "price_desc" | "stock_asc",
                    )
                  }
                >
                  <SelectTrigger aria-label="Sort products" className="w-44">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name_asc">Name (A-Z)</SelectItem>
                    <SelectItem value="price_asc">Price (Low-High)</SelectItem>
                    <SelectItem value="price_desc">Price (High-Low)</SelectItem>
                    <SelectItem value="stock_asc">Stock (Low-High)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5">
                  <span className="text-xs font-medium">
                    {selectedIds.length} selected
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleBulkStatus("active")}
                  >
                    Set Active
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleBulkStatus("draft")}
                  >
                    Set Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleBulkStatus("archived")}
                  >
                    Archive Selected
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Product Listing */}
        {pagedProducts.length === 0 ? (
          <EmptyState
            title="No matching products"
            description="Adjust filters or search query to inspect catalog items."
          />
        ) : (
          <Card>
            <CardContent className="p-0 sm:p-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">Select</TableHead>
                      <TableHead>Product / SKU</TableHead>
                      <TableHead>Category & Brand</TableHead>
                      <TableHead>Price / MRP</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedProducts.map((product) => {
                      const firstVar = product.variants[0];
                      const cat = catMap.get(product.categoryId);
                      const brand = product.brandId
                        ? brandMap.get(product.brandId)
                        : undefined;
                      const avail = product.variants.reduce(
                        (s, v) =>
                          s +
                          computeVariantAvailable(
                            v.stockOnHand,
                            v.stockReserved,
                          ),
                        0,
                      );

                      return (
                        <TableRow key={product.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedIds.includes(product.id)}
                              onCheckedChange={() => toggleSelect(product.id)}
                              aria-label={`Select ${product.name.en}`}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="min-w-[160px] space-y-0.5">
                              <p className="font-semibold">
                                {getAdminLocalizedText(product.name, locale)}
                              </p>
                              <p className="text-xs text-muted-foreground tabular-nums">
                                {firstVar?.sku ?? "No SKU"} ·{" "}
                                {product.variants.length} variant(s) ·{" "}
                                {product.saleType === "weighted"
                                  ? "Weighted"
                                  : "Packaged"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <p>
                              {cat
                                ? getAdminLocalizedText(cat.name, locale)
                                : "—"}
                            </p>
                            <p className="text-muted-foreground">
                              {brand?.name ?? "Unbranded"}
                            </p>
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {firstVar ? (
                              <div>
                                <span className="font-semibold">
                                  {formatAdminInrFromPaise(
                                    firstVar.sellingPricePaise,
                                  )}
                                </span>
                                <span className="ml-1.5 text-xs text-muted-foreground line-through">
                                  {formatAdminInrFromPaise(firstVar.mrpPaise)}
                                </span>
                              </div>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            <Badge
                              variant={
                                avail === 0
                                  ? "error"
                                  : avail <= (firstVar?.lowStockThreshold ?? 5)
                                    ? "warning"
                                    : "success"
                              }
                            >
                              {avail} avail
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                product.status === "active"
                                  ? "default"
                                  : product.status === "draft"
                                    ? "secondary"
                                    : "outline"
                              }
                            >
                              {product.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label={`Preview ${product.name.en}`}
                                onClick={() => setPreviewProduct(product)}
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setEditingProduct(product)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const res = duplicateProduct(product.id);
                                  if (res.ok) {
                                    toast({
                                      variant: "success",
                                      title: "Duplicated product into draft",
                                    });
                                  }
                                }}
                              >
                                Duplicate
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                <span>
                  Showing {pagedProducts.length} of {filteredProducts.length}{" "}
                  products
                </span>
                <Pagination
                  currentPage={safePage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* 7-Tab Product Editor Dialog */}
        <Dialog
          open={editingProduct !== null}
          onOpenChange={(open) => {
            if (!open) setEditingProduct(null);
          }}
        >
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>
                {editingProduct?.name.en
                  ? `Edit Product: ${editingProduct.name.en}`
                  : "Create Product (Demo Editor)"}
              </DialogTitle>
              <DialogDescription>
                {editingProduct?.referencedInOrders
                  ? "Referenced in historical demo orders — archive instead of destructive delete."
                  : "Monorepo demo product editor using integer paise."}
              </DialogDescription>
            </DialogHeader>

            {editingProduct && (
              <form onSubmit={handleSaveEditor} className="space-y-4">
                <Tabs defaultValue="general">
                  <TabsList className="flex flex-wrap gap-1 h-auto">
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="pricing">Pricing & Tax</TabsTrigger>
                    <TabsTrigger value="variants">Variants</TabsTrigger>
                    <TabsTrigger value="inventory">Inventory</TabsTrigger>
                    <TabsTrigger value="media">Images</TabsTrigger>
                    <TabsTrigger value="info">Product Info</TabsTrigger>
                    <TabsTrigger value="seo">SEO</TabsTrigger>
                  </TabsList>

                  {/* Tab 1: General */}
                  <TabsContent value="general" className="space-y-3 pt-2">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="prod-name-en">Name (English)</Label>
                        <Input
                          id="prod-name-en"
                          value={editingProduct.name.en}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              name: {
                                ...editingProduct.name,
                                en: e.target.value,
                              },
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="prod-name-hi">Name (Hindi)</Label>
                        <Input
                          id="prod-name-hi"
                          value={editingProduct.name.hi}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              name: {
                                ...editingProduct.name,
                                hi: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="prod-slug">URL Slug</Label>
                        <Input
                          id="prod-slug"
                          value={editingProduct.slug}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              slug: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Product Status</Label>
                        <Select
                          value={editingProduct.status}
                          onValueChange={(v) =>
                            setEditingProduct({
                              ...editingProduct,
                              status: v as AdminProductStatus,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label>Category</Label>
                        <Select
                          value={editingProduct.categoryId}
                          onValueChange={(v) =>
                            setEditingProduct({
                              ...editingProduct,
                              categoryId: v,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {snapshot.categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name.en}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label>Brand</Label>
                        <Select
                          value={editingProduct.brandId ?? "none"}
                          onValueChange={(v) =>
                            setEditingProduct({
                              ...editingProduct,
                              brandId: v === "none" ? undefined : v,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No Brand</SelectItem>
                            {snapshot.brands.map((brand) => (
                              <SelectItem key={brand.id} value={brand.id}>
                                {brand.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="prod-desc-en">
                        Description (English)
                      </Label>
                      <Textarea
                        id="prod-desc-en"
                        rows={2}
                        value={editingProduct.description.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            description: {
                              ...editingProduct.description,
                              en: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </TabsContent>

                  {/* Tab 2: Pricing & Tax */}
                  <TabsContent value="pricing" className="space-y-3 pt-2">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <Label>Sale Type</Label>
                        <Select
                          value={editingProduct.saleType}
                          onValueChange={(v) =>
                            setEditingProduct({
                              ...editingProduct,
                              saleType: v as AdminSaleType,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="packaged">Packaged</SelectItem>
                            <SelectItem value="weighted">
                              Weighted (Loose Produce)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="prod-hsn">HSN Code</Label>
                        <Input
                          id="prod-hsn"
                          value={editingProduct.hsnCode ?? ""}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              hsnCode: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="prod-gst">GST Slab (%)</Label>
                        <Input
                          id="prod-gst"
                          type="number"
                          min={0}
                          max={28}
                          value={editingProduct.gstRatePercent ?? 0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              gstRatePercent: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                    </div>

                    {editingProduct.variants[0] && (
                      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <Label htmlFor="primary-mrp">
                            Primary Variant MRP (Paise) —{" "}
                            {formatAdminInrFromPaise(
                              editingProduct.variants[0].mrpPaise,
                            )}
                          </Label>
                          <Input
                            id="primary-mrp"
                            type="number"
                            min={100}
                            value={editingProduct.variants[0].mrpPaise}
                            onChange={(e) => {
                              const nextMrp = Number(e.target.value) || 0;
                              setEditingProduct({
                                ...editingProduct,
                                variants: editingProduct.variants.map(
                                  (v, idx) =>
                                    idx === 0 ? { ...v, mrpPaise: nextMrp } : v,
                                ),
                              });
                            }}
                          />
                        </div>

                        <div className="space-y-1">
                          <Label htmlFor="primary-selling">
                            Primary Selling Price (Paise) —{" "}
                            {formatAdminInrFromPaise(
                              editingProduct.variants[0].sellingPricePaise,
                            )}
                          </Label>
                          <Input
                            id="primary-selling"
                            type="number"
                            min={100}
                            value={editingProduct.variants[0].sellingPricePaise}
                            onChange={(e) => {
                              const nextSell = Number(e.target.value) || 0;
                              setEditingProduct({
                                ...editingProduct,
                                variants: editingProduct.variants.map(
                                  (v, idx) =>
                                    idx === 0
                                      ? { ...v, sellingPricePaise: nextSell }
                                      : v,
                                ),
                              });
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Tab 3: Variants */}
                  <TabsContent value="variants" className="space-y-3 pt-2">
                    <div className="space-y-2">
                      {editingProduct.variants.map((variant, idx) => (
                        <div
                          key={variant.id}
                          className="grid grid-cols-2 gap-2 rounded-lg border border-border p-3 sm:grid-cols-4"
                        >
                          <div className="space-y-1">
                            <Label>SKU</Label>
                            <Input
                              value={variant.sku}
                              onChange={(e) => {
                                const updated = [...editingProduct.variants];
                                updated[idx] = {
                                  ...variant,
                                  sku: e.target.value,
                                };
                                setEditingProduct({
                                  ...editingProduct,
                                  variants: updated,
                                });
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Barcode</Label>
                            <Input
                              value={variant.barcode}
                              onChange={(e) => {
                                const updated = [...editingProduct.variants];
                                updated[idx] = {
                                  ...variant,
                                  barcode: e.target.value,
                                };
                                setEditingProduct({
                                  ...editingProduct,
                                  variants: updated,
                                });
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Pack Label</Label>
                            <Input
                              value={variant.label}
                              onChange={(e) => {
                                const updated = [...editingProduct.variants];
                                updated[idx] = {
                                  ...variant,
                                  label: e.target.value,
                                };
                                setEditingProduct({
                                  ...editingProduct,
                                  variants: updated,
                                });
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Low Stock Alert</Label>
                            <Input
                              type="number"
                              min={0}
                              value={variant.lowStockThreshold}
                              onChange={(e) => {
                                const updated = [...editingProduct.variants];
                                updated[idx] = {
                                  ...variant,
                                  lowStockThreshold:
                                    Number(e.target.value) || 0,
                                };
                                setEditingProduct({
                                  ...editingProduct,
                                  variants: updated,
                                });
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const suffix = String(Date.now()).slice(-4);
                        const newVar: AdminVariantRecord = {
                          id: `v-${suffix}`,
                          sku: `${editingProduct.variants[0]?.sku ?? "OKM"}-V${suffix}`,
                          barcode: `8901888${suffix}`,
                          label: "Extra Variant",
                          unitLabel: "1 unit",
                          mrpPaise:
                            editingProduct.variants[0]?.mrpPaise ?? 10000,
                          sellingPricePaise:
                            editingProduct.variants[0]?.sellingPricePaise ??
                            9000,
                          stockOnHand: 0,
                          stockReserved: 0,
                          lowStockThreshold: 5,
                          batches: [],
                        };
                        setEditingProduct({
                          ...editingProduct,
                          variants: [...editingProduct.variants, newVar],
                        });
                      }}
                    >
                      <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
                      Add Variant
                    </Button>
                  </TabsContent>

                  {/* Tab 4: Inventory Summary */}
                  <TabsContent value="inventory" className="space-y-3 pt-2">
                    <Alert variant="info">
                      <AlertDescription className="text-xs">
                        Stock adjustments require a reason and write to the
                        immutable inventory ledger.{" "}
                        <Link
                          href="/inventory"
                          className="font-semibold underline"
                        >
                          Open Inventory Management
                        </Link>
                      </AlertDescription>
                    </Alert>
                    {editingProduct.variants.map((v) => (
                      <div
                        key={v.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm tabular-nums"
                      >
                        <span className="font-medium">
                          {v.label} ({v.sku})
                        </span>
                        <div className="flex gap-3 text-xs">
                          <span>On hand: {v.stockOnHand}</span>
                          <span>Reserved: {v.stockReserved}</span>
                          <span className="font-semibold">
                            Available:{" "}
                            {computeVariantAvailable(
                              v.stockOnHand,
                              v.stockReserved,
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  {/* Tab 5: Images & Media */}
                  <TabsContent value="media" className="space-y-3 pt-2">
                    <Alert variant="info">
                      <AlertDescription className="text-xs">
                        Signed Cloudinary uploads connect in Phase B4. External
                        HTTPS URLs or local `/images/*` fixtures may be attached
                        below.
                      </AlertDescription>
                    </Alert>
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://example.com/product.jpg or /images/demo/..."
                        value={imageUrlDraft}
                        onChange={(e) => setImageUrlDraft(e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          if (!isValidAdminImageUrl(imageUrlDraft)) {
                            toast({
                              variant: "error",
                              title:
                                "Enter a valid HTTPS URL or /images/ asset path.",
                            });
                            return;
                          }
                          setEditingProduct({
                            ...editingProduct,
                            images: [
                              ...editingProduct.images,
                              {
                                id: `img-${Date.now()}`,
                                url: imageUrlDraft.trim(),
                                alt: editingProduct.name.en || "Product image",
                                source: "external_url",
                              },
                            ],
                          });
                          setImageUrlDraft("");
                        }}
                      >
                        Attach URL
                      </Button>
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {editingProduct.images.map((img) => (
                        <li
                          key={img.id}
                          className="flex items-center justify-between rounded border border-border px-2.5 py-1.5"
                        >
                          <span className="truncate">{img.url}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                images: editingProduct.images.filter(
                                  (item) => item.id !== img.id,
                                ),
                              })
                            }
                          >
                            Remove
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </TabsContent>

                  {/* Tab 6: Product Information */}
                  <TabsContent value="info" className="space-y-3 pt-2">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor="prod-origin">Country of Origin</Label>
                        <Input
                          id="prod-origin"
                          value={editingProduct.details.countryOfOrigin ?? ""}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              details: {
                                ...editingProduct.details,
                                countryOfOrigin: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="prod-shelf">Shelf Life</Label>
                        <Input
                          id="prod-shelf"
                          value={editingProduct.details.shelfLife ?? ""}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              details: {
                                ...editingProduct.details,
                                shelfLife: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-storage">
                        Storage Instructions (Optional)
                      </Label>
                      <Input
                        id="prod-storage"
                        value={editingProduct.details.storageInstructions ?? ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            details: {
                              ...editingProduct.details,
                              storageInstructions: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                      <Switch
                        checked={editingProduct.details.returnEligible}
                        onCheckedChange={(checked) =>
                          setEditingProduct({
                            ...editingProduct,
                            details: {
                              ...editingProduct.details,
                              returnEligible: checked,
                            },
                          })
                        }
                      />
                      <span>Eligible for customer return / replacement</span>
                    </label>
                  </TabsContent>

                  {/* Tab 7: SEO */}
                  <TabsContent value="seo" className="space-y-3 pt-2">
                    <div className="space-y-1">
                      <Label htmlFor="seo-title">Meta Title</Label>
                      <Input
                        id="seo-title"
                        value={editingProduct.seo.metaTitle ?? ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            seo: {
                              ...editingProduct.seo,
                              metaTitle: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="seo-desc">Meta Description</Label>
                      <Textarea
                        id="seo-desc"
                        rows={2}
                        value={editingProduct.seo.metaDescription ?? ""}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            seo: {
                              ...editingProduct.seo,
                              metaDescription: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    Save Product
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Live Storefront Product Preview Dialog */}
        <Dialog
          open={previewProduct !== null}
          onOpenChange={(open) => {
            if (!open) setPreviewProduct(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Storefront Product Preview (Demo)</DialogTitle>
              <DialogDescription>
                Shows live presentation parity for customer storefront
                rendering.
              </DialogDescription>
            </DialogHeader>
            {previewProduct && (
              <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline">
                    {previewProduct.saleType === "weighted"
                      ? "Weighted Product"
                      : "Packaged"}
                  </Badge>
                  <Badge>{previewProduct.status}</Badge>
                </div>
                <h3 className="text-lg font-bold">
                  {previewProduct.name.en} / {previewProduct.name.hi}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {previewProduct.description.en || "No English description."}
                </p>
                {previewProduct.variants[0] && (
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-xl font-bold text-primary">
                      {formatAdminInrFromPaise(
                        previewProduct.variants[0].sellingPricePaise,
                      )}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatAdminInrFromPaise(
                        previewProduct.variants[0].mrpPaise,
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({previewProduct.variants[0].label})
                    </span>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Bulk CSV / Excel Import & Export Dialog */}
        <Dialog open={bulkModalOpen} onOpenChange={setBulkModalOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Bulk Catalog Import & Safe Export</DialogTitle>
              <DialogDescription>
                Bounded to {MAX_BULK_IMPORT_ROWS} rows and 1 MiB. Native `.xlsx`
                workbook parsing is deferred until a vetted spreadsheet parser
                connects; CSV exports guard against formula injection.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                >
                  <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Download CSV Template
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportCsv}
                >
                  <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Export Safe CSV
                </Button>
              </div>

              <div className="space-y-1">
                <Label htmlFor="bulk-csv-file">
                  Upload CSV File (Optional)
                </Label>
                <Input
                  id="bulk-csv-file"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvFileChange}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="bulk-csv-text">CSV Content Preview</Label>
                <Textarea
                  id="bulk-csv-text"
                  rows={5}
                  value={csvText}
                  onChange={(e) => {
                    setCsvText(e.target.value);
                    setImportSummary(null);
                  }}
                />
              </div>

              {parsedHeaders.length > 0 && (
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-border p-2.5 text-xs sm:grid-cols-3">
                  <div>
                    <span className="font-semibold">Detected Headers:</span>
                  </div>
                  <div className="col-span-2 truncate text-muted-foreground">
                    {parsedHeaders.join(", ")}
                  </div>
                  <div className="space-y-1">
                    <Label>SKU Column</Label>
                    <Input
                      value={columnMap.sku}
                      onChange={(e) =>
                        setColumnMap({ ...columnMap, sku: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Name Column</Label>
                    <Input
                      value={columnMap.nameEn}
                      onChange={(e) =>
                        setColumnMap({ ...columnMap, nameEn: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Category Slug Column</Label>
                    <Input
                      value={columnMap.categorySlug}
                      onChange={(e) =>
                        setColumnMap({
                          ...columnMap,
                          categorySlug: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={handlePreviewCsvImport}
              >
                Validate & Preview Import
              </Button>

              {importSummary && (
                <div className="space-y-2 rounded-lg border border-border p-3 text-xs">
                  <div className="flex flex-wrap gap-2 font-semibold">
                    <span>Total: {importSummary.totalRows}</span>
                    <span className="text-primary">
                      Valid: {importSummary.validRows}
                    </span>
                    <span className="text-destructive">
                      Invalid: {importSummary.invalidRows}
                    </span>
                    {importSummary.duplicateSkus.length > 0 && (
                      <span>
                        Duplicates: {importSummary.duplicateSkus.join(", ")}
                      </span>
                    )}
                  </div>
                  <ul className="max-h-40 space-y-1 overflow-y-auto">
                    {importSummary.rows.map((r) => (
                      <li
                        key={r.rowNumber}
                        className="flex flex-wrap justify-between border-b border-border/50 pb-1"
                      >
                        <span>
                          Row {r.rowNumber}: {r.sku} — {r.nameEn}
                        </span>
                        <span
                          className={
                            r.errors.length > 0
                              ? "text-destructive"
                              : "text-primary"
                          }
                        >
                          {r.errors.length > 0 ? r.errors.join("; ") : "Valid"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {importSummary.validRows > 0 && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleConfirmCsvImport}
                    >
                      Confirm & Import {importSummary.validRows} Draft
                      Product(s)
                    </Button>
                  )}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Spreadsheet Bulk Price Editor Dialog */}
        <Dialog open={spreadsheetOpen} onOpenChange={setSpreadsheetOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Spreadsheet Bulk Price Editor (Demo)</DialogTitle>
              <DialogDescription>
                Requires confirmation before applying integer paise price edits.
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>MRP (Paise)</TableHead>
                    <TableHead>Selling (Paise)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {snapshot.products.flatMap((p) =>
                    p.variants.map((v) => {
                      const row = priceEdits[v.id] ?? {
                        mrpPaise: v.mrpPaise,
                        sellingPricePaise: v.sellingPricePaise,
                      };
                      return (
                        <TableRow key={v.id}>
                          <TableCell className="text-xs font-mono">
                            {v.sku}
                          </TableCell>
                          <TableCell className="text-xs">
                            {p.name.en} ({v.label})
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="h-9 w-28"
                              value={row.mrpPaise}
                              onChange={(e) =>
                                setPriceEdits({
                                  ...priceEdits,
                                  [v.id]: {
                                    ...row,
                                    mrpPaise: Number(e.target.value) || 0,
                                  },
                                })
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              className="h-9 w-28"
                              value={row.sellingPricePaise}
                              onChange={(e) =>
                                setPriceEdits({
                                  ...priceEdits,
                                  [v.id]: {
                                    ...row,
                                    sellingPricePaise:
                                      Number(e.target.value) || 0,
                                  },
                                })
                              }
                            />
                          </TableCell>
                        </TableRow>
                      );
                    }),
                  )}
                </TableBody>
              </Table>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSpreadsheetOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleSaveSpreadsheetEdits}
              >
                Confirm Bulk Price Update
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminOpsGuard>
  );
}
