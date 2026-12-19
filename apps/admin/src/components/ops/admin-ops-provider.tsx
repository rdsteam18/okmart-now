"use client";

import * as React from "react";
import { hasAdminPermission } from "@/lib/admin/helpers";
import type { AdminNavItemId } from "@/lib/admin/types";
import { ADMIN_NAV_ITEMS } from "@/lib/data/demo-admin";
import {
  applyInventoryMutation,
  canArchiveBrand,
  canArchiveCategory,
  computeKhataAvailablePaise,
  detectDuplicateSkus,
  isRestockDecisionAllowed,
  isSlugDuplicate,
  normalizeAdminSlug,
  transitionOrderStatus,
  validateKhataLimitChange,
  validateKhataRepayment,
  validateRefundAmountPaise,
  validateReturnApprovalQty,
  wouldCreateCategoryCycle,
} from "@/lib/admin-ops/helpers";
import type {
  AdminBrandRecord,
  AdminCategoryNode,
  AdminCustomerRecord,
  AdminInventoryLedgerEntry,
  AdminInventoryMode,
  AdminKhataStatus,
  AdminLedgerKind,
  AdminOpsSnapshot,
  AdminOrderLifecycleStatus,
  AdminProductRecord,
  AdminRestockDecision,
  BulkImportPreviewRow,
} from "@/lib/admin-ops/types";
import { useAdminState } from "@/components/shell/admin-state-provider";

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AdminOpsContextValue {
  snapshot: AdminOpsSnapshot;
  canAccessModule: (itemId: AdminNavItemId) => boolean;
  saveProduct: (product: AdminProductRecord) => ActionResult;
  duplicateProduct: (productId: string) => ActionResult;
  bulkUpdateProductStatus: (
    productIds: string[],
    status: AdminProductRecord["status"],
  ) => ActionResult;
  applyBulkImportRows: (rows: BulkImportPreviewRow[]) => ActionResult;
  applySpreadsheetPriceEdits: (
    updates: {
      productId: string;
      variantId: string;
      mrpPaise: number;
      sellingPricePaise: number;
    }[],
  ) => ActionResult;
  saveCategory: (cat: AdminCategoryNode) => ActionResult;
  archiveCategory: (categoryId: string) => ActionResult;
  saveBrand: (brand: AdminBrandRecord) => ActionResult;
  archiveBrand: (brandId: string) => ActionResult;
  setInventoryMode: (mode: AdminInventoryMode) => ActionResult;
  mutateInventory: (params: {
    productId: string;
    variantId: string;
    kind: AdminLedgerKind;
    quantityDelta: number;
    newPhysicalCount?: number;
    reason: string;
    batchNumber?: string;
    expiryDate?: string;
  }) => ActionResult;
  transitionOrder: (
    orderId: string,
    nextStatus: AdminOrderLifecycleStatus,
    note: string,
  ) => ActionResult;
  updateOrderPickedBatch: (
    orderId: string,
    itemId: string,
    batchNumber: string,
  ) => ActionResult;
  updateWeightedActuals: (
    orderId: string,
    itemId: string,
    actualGrams: number,
    reason: string,
  ) => ActionResult;
  updateSubstitutionStatus: (
    orderId: string,
    status: "approved" | "rejected",
    note: string,
  ) => ActionResult;
  verifyManualUpiPayment: (
    paymentId: string,
    confirmUtr: string,
  ) => ActionResult;
  markPaymentFailedOrReconciled: (
    paymentId: string,
    reconciled: boolean,
  ) => ActionResult;
  processDemoRefund: (
    paymentId: string,
    amountPaise: number,
    reason: string,
  ) => ActionResult;
  decideReturnRequest: (params: {
    requestId: string;
    decision: "approved" | "rejected";
    approvedQty: number;
    restockDecision: AdminRestockDecision;
    note: string;
  }) => ActionResult;
  addCustomerNote: (customerId: string, note: string) => ActionResult;
  toggleCustomerStatus: (customerId: string) => ActionResult;
  updateKhataStatus: (
    accountId: string,
    status: AdminKhataStatus,
  ) => ActionResult;
  updateKhataLimit: (accountId: string, newLimitPaise: number) => ActionResult;
  recordKhataRepayment: (
    accountId: string,
    amountPaise: number,
    note: string,
  ) => ActionResult;
}

const AdminOpsContext = React.createContext<AdminOpsContextValue | null>(null);

interface AdminOpsProviderProps {
  initialSnapshot: AdminOpsSnapshot;
  children: React.ReactNode;
}

export function AdminOpsProvider({
  initialSnapshot,
  children,
}: AdminOpsProviderProps) {
  const { isDemoMode, isAuthenticated, roleId, roles, modules } =
    useAdminState();
  const [baseSnapshot, setSnapshot] =
    React.useState<AdminOpsSnapshot>(initialSnapshot);

  const remote = initialSnapshot.inventoryMode === "external_pos";
  const snapshot = remote ? initialSnapshot : baseSnapshot;
  const currentRole = roles.find((r) => r.id === roleId) ?? roles[0];

  const canAccessModule = React.useCallback(
    (itemId: AdminNavItemId): boolean => {
      if (!isDemoMode || !isAuthenticated || !currentRole) return false;
      const navItem = ADMIN_NAV_ITEMS.find((n) => n.id === itemId);
      if (!navItem) return false;
      if (navItem.moduleKey && !modules[navItem.moduleKey]) return false;
      return hasAdminPermission({
        roleId,
        roles,
        customPermissions: currentRole.permissions,
        required: navItem.requiredPermission,
      });
    },
    [isDemoMode, isAuthenticated, currentRole, modules, roleId, roles],
  );

  const guardMutation = React.useCallback(
    (itemId: AdminNavItemId): ActionResult | null => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return {
          ok: false,
          error:
            "Admin is offline. Mutations cannot be queued or saved without live connection.",
        };
      }
      if (!isDemoMode) {
        return {
          ok: false,
          error: "Demo mutations are disabled in unconfigured production.",
        };
      }
      if (!isAuthenticated) {
        return { ok: false, error: "Admin sign-in is required." };
      }
      if (remote && (itemId === "inventory" || itemId === "products"))
        return {
          ok: false,
          error: "Disconnect the POS first. POS controls stock and prices.",
        };
      if (!canAccessModule(itemId)) {
        return {
          ok: false,
          error: "Current role view does not permit this action.",
        };
      }
      return null;
    },
    [isDemoMode, isAuthenticated, canAccessModule, remote],
  );

  const saveProduct = React.useCallback(
    (product: AdminProductRecord): ActionResult => {
      const blocked = guardMutation("products");
      if (blocked) return blocked;

      const skus = product.variants.map((v) => v.sku);
      const dupes = detectDuplicateSkus(snapshot.products, skus, product.id);
      if (dupes.length > 0) {
        return {
          ok: false,
          error: `Duplicate SKU detected: ${dupes.join(", ")}`,
        };
      }

      if (isSlugDuplicate(product.slug, snapshot.products, product.id)) {
        return { ok: false, error: `Slug "${product.slug}" already exists.` };
      }

      for (const variant of product.variants) {
        if (
          !Number.isInteger(variant.mrpPaise) ||
          !Number.isInteger(variant.sellingPricePaise) ||
          variant.mrpPaise <= 0 ||
          variant.sellingPricePaise <= 0 ||
          variant.sellingPricePaise > variant.mrpPaise
        ) {
          return {
            ok: false,
            error: `Invalid pricing on variant ${variant.sku}: selling price must be > 0 and <= MRP.`,
          };
        }
      }

      setSnapshot((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...prev.products],
        };
      });
      return { ok: true };
    },
    [guardMutation, snapshot.products],
  );

  const duplicateProduct = React.useCallback(
    (productId: string): ActionResult => {
      const blocked = guardMutation("products");
      if (blocked) return blocked;

      const source = snapshot.products.find((p) => p.id === productId);
      if (!source) return { ok: false, error: "Product not found." };

      const suffix = String(Date.now()).slice(-4);
      const copy: AdminProductRecord = {
        ...source,
        id: `p-copy-${suffix}`,
        slug: `${source.slug}-copy-${suffix}`,
        status: "draft",
        referencedInOrders: false,
        name: {
          en: `${source.name.en} (Copy)`,
          hi: `${source.name.hi} (प्रति)`,
        },
        variants: source.variants.map((v, idx) => ({
          ...v,
          id: `v-copy-${suffix}-${idx + 1}`,
          sku: `${v.sku}-CP${suffix}`,
          barcode: `${v.barcode.slice(0, 8)}${suffix}`,
          stockReserved: 0,
          batches: [],
        })),
      };

      setSnapshot((prev) => ({
        ...prev,
        products: [copy, ...prev.products],
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.products],
  );

  const bulkUpdateProductStatus = React.useCallback(
    (
      productIds: string[],
      status: AdminProductRecord["status"],
    ): ActionResult => {
      const blocked = guardMutation("products");
      if (blocked) return blocked;

      const idSet = new Set(productIds);
      setSnapshot((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          idSet.has(p.id) ? { ...p, status } : p,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const applyBulkImportRows = React.useCallback(
    (rows: BulkImportPreviewRow[]): ActionResult => {
      const blocked = guardMutation("products");
      if (blocked) return blocked;

      const valid = rows.filter((r) => r.errors.length === 0);
      if (valid.length === 0) {
        return { ok: false, error: "No valid rows to import." };
      }

      const catBySlug = new Map(
        snapshot.categories.map((c) => [normalizeAdminSlug(c.slug), c.id]),
      );
      const brandBySlug = new Map(
        snapshot.brands.map((b) => [normalizeAdminSlug(b.slug), b.id]),
      );

      const importedProducts: AdminProductRecord[] = valid.map((row, idx) => {
        const stamp = `${Date.now()}-${idx}`;
        const catId =
          catBySlug.get(normalizeAdminSlug(row.categorySlug)) ??
          snapshot.categories[0]?.id ??
          "cat-staples";
        const brandId = row.brandSlug
          ? brandBySlug.get(normalizeAdminSlug(row.brandSlug))
          : undefined;
        const slug = `${normalizeAdminSlug(row.nameEn)}-${row.rowNumber}`;

        return {
          id: `p-imp-${stamp}`,
          slug,
          name: { en: row.nameEn, hi: row.nameEn },
          description: {
            en: "Imported via demo bulk CSV tool.",
            hi: "बल्क CSV द्वारा आयातित डेमो उत्पाद।",
          },
          categoryId: catId,
          brandId,
          status: "draft",
          saleType: "packaged",
          images: [],
          details: { returnEligible: true },
          seo: {},
          referencedInOrders: false,
          variants: [
            {
              id: `v-imp-${stamp}`,
              sku: row.sku,
              barcode: `8909${stamp.replace(/\D/g, "").slice(-8)}`,
              label: "Standard Pack",
              unitLabel: "1 unit",
              mrpPaise: row.mrpPaise,
              sellingPricePaise: row.sellingPricePaise,
              stockOnHand: row.stockOnHand,
              stockReserved: 0,
              lowStockThreshold: 5,
              batches: [],
            },
          ],
        };
      });

      setSnapshot((prev) => ({
        ...prev,
        products: [...importedProducts, ...prev.products],
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.brands, snapshot.categories],
  );

  const applySpreadsheetPriceEdits = React.useCallback(
    (
      updates: {
        productId: string;
        variantId: string;
        mrpPaise: number;
        sellingPricePaise: number;
      }[],
    ): ActionResult => {
      const blocked = guardMutation("products");
      if (blocked) return blocked;

      for (const upd of updates) {
        if (
          !Number.isInteger(upd.mrpPaise) ||
          !Number.isInteger(upd.sellingPricePaise) ||
          upd.mrpPaise <= 0 ||
          upd.sellingPricePaise <= 0 ||
          upd.sellingPricePaise > upd.mrpPaise
        ) {
          return {
            ok: false,
            error: "All prices must be positive integers with Selling <= MRP.",
          };
        }
      }

      const byVariant = new Map(updates.map((u) => [u.variantId, u]));
      setSnapshot((prev) => ({
        ...prev,
        products: prev.products.map((p) => ({
          ...p,
          variants: p.variants.map((v) => {
            const match = byVariant.get(v.id);
            return match
              ? {
                  ...v,
                  mrpPaise: match.mrpPaise,
                  sellingPricePaise: match.sellingPricePaise,
                }
              : v;
          }),
        })),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const saveCategory = React.useCallback(
    (cat: AdminCategoryNode): ActionResult => {
      const blocked = guardMutation("categories");
      if (blocked) return blocked;

      if (isSlugDuplicate(cat.slug, snapshot.categories, cat.id)) {
        return { ok: false, error: `Category slug "${cat.slug}" exists.` };
      }
      if (wouldCreateCategoryCycle(snapshot.categories, cat.id, cat.parentId)) {
        return {
          ok: false,
          error: "Circular category parent hierarchy is not allowed.",
        };
      }

      setSnapshot((prev) => {
        const exists = prev.categories.some((c) => c.id === cat.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
            : [...prev.categories, cat],
        };
      });
      return { ok: true };
    },
    [guardMutation, snapshot.categories],
  );

  const archiveCategory = React.useCallback(
    (categoryId: string): ActionResult => {
      const blocked = guardMutation("categories");
      if (blocked) return blocked;

      const check = canArchiveCategory(
        snapshot.categories,
        snapshot.products,
        categoryId,
      );
      if (!check.allowed) return { ok: false, error: check.reason };

      setSnapshot((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId ? { ...c, visible: false } : c,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.categories, snapshot.products],
  );

  const saveBrand = React.useCallback(
    (brand: AdminBrandRecord): ActionResult => {
      const blocked = guardMutation("brands");
      if (blocked) return blocked;

      if (isSlugDuplicate(brand.slug, snapshot.brands, brand.id)) {
        return { ok: false, error: `Brand slug "${brand.slug}" exists.` };
      }

      setSnapshot((prev) => {
        const exists = prev.brands.some((b) => b.id === brand.id);
        return {
          ...prev,
          brands: exists
            ? prev.brands.map((b) => (b.id === brand.id ? brand : b))
            : [...prev.brands, brand],
        };
      });
      return { ok: true };
    },
    [guardMutation, snapshot.brands],
  );

  const archiveBrand = React.useCallback(
    (brandId: string): ActionResult => {
      const blocked = guardMutation("brands");
      if (blocked) return blocked;

      const check = canArchiveBrand(snapshot.products, brandId);
      if (!check.allowed) return { ok: false, error: check.reason };

      setSnapshot((prev) => ({
        ...prev,
        brands: prev.brands.map((b) =>
          b.id === brandId ? { ...b, visible: false } : b,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.products],
  );

  const setInventoryMode = React.useCallback(
    (mode: AdminInventoryMode): ActionResult => {
      const blocked = guardMutation("inventory");
      if (blocked) return blocked;
      setSnapshot((prev) => ({
        ...prev,
        inventoryMode: mode,
        posAuthorityLabel:
          mode === "external_pos"
            ? "External POS · read-only preview"
            : "Independent Online Inventory (Authoritative in V1)",
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const mutateInventory = React.useCallback(
    (params: {
      productId: string;
      variantId: string;
      kind: AdminLedgerKind;
      quantityDelta: number;
      newPhysicalCount?: number;
      reason: string;
      batchNumber?: string;
      expiryDate?: string;
    }): ActionResult => {
      const blocked = guardMutation("inventory");
      if (blocked) return blocked;

      const targetProduct = snapshot.products.find(
        (p) => p.id === params.productId,
      );
      if (!targetProduct) return { ok: false, error: "Product not found." };

      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      const res = applyInventoryMutation({
        product: targetProduct,
        variantId: params.variantId,
        kind: params.kind,
        quantityDelta: params.quantityDelta,
        newPhysicalCount: params.newPhysicalCount,
        reason: params.reason,
        batchNumber: params.batchNumber,
        expiryDate: params.expiryDate,
        inventoryMode: snapshot.inventoryMode,
        actorRole: currentRole?.name.en ?? "Admin",
        timestamp,
      });

      if (!res.ok) return { ok: false, error: res.error };

      setSnapshot((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === params.productId ? res.updatedProduct : p,
        ),
        ledger: [res.ledgerEntry as AdminInventoryLedgerEntry, ...prev.ledger],
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.inventoryMode, snapshot.products, currentRole],
  );

  const transitionOrder = React.useCallback(
    (
      orderId: string,
      nextStatus: AdminOrderLifecycleStatus,
      note: string,
    ): ActionResult => {
      const blocked = guardMutation("orders");
      if (blocked) return blocked;

      const targetOrder = snapshot.orders.find((o) => o.id === orderId);
      if (!targetOrder) return { ok: false, error: "Order not found." };

      const res = transitionOrderStatus({
        order: targetOrder,
        nextStatus,
        actor: currentRole?.name.en ?? "Admin",
        note: note.trim() || `Status updated to ${nextStatus}`,
        timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
      });
      if (!res.ok) return { ok: false, error: res.error };

      setSnapshot((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? res.updatedOrder : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.orders, currentRole],
  );

  const updateOrderPickedBatch = React.useCallback(
    (orderId: string, itemId: string, batchNumber: string): ActionResult => {
      const blocked = guardMutation("orders");
      if (blocked) return blocked;
      setSnapshot((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                items: o.items.map((item) =>
                  item.id === itemId
                    ? {
                        ...item,
                        pickedBatchNumber: batchNumber.trim() || undefined,
                      }
                    : item,
                ),
              }
            : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const updateWeightedActuals = React.useCallback(
    (
      orderId: string,
      itemId: string,
      actualGrams: number,
      reason: string,
    ): ActionResult => {
      const blocked = guardMutation("orders");
      if (blocked) return blocked;

      if (!Number.isInteger(actualGrams) || actualGrams <= 0) {
        return { ok: false, error: "Actual grams must be positive integer." };
      }

      setSnapshot((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                items: o.items.map((item) =>
                  item.id === itemId
                    ? {
                        ...item,
                        actualGrams,
                        weightAdjustmentReason:
                          reason.trim() || "Weight adjusted during packing",
                      }
                    : item,
                ),
              }
            : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const updateSubstitutionStatus = React.useCallback(
    (
      orderId: string,
      status: "approved" | "rejected",
      note: string,
    ): ActionResult => {
      const blocked = guardMutation("orders");
      if (blocked) return blocked;

      setSnapshot((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId && o.substitution
            ? {
                ...o,
                substitution: {
                  ...o.substitution,
                  customerApprovalStatus: status,
                  reason: note.trim() || o.substitution.reason,
                },
              }
            : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const verifyManualUpiPayment = React.useCallback(
    (paymentId: string, confirmUtr: string): ActionResult => {
      const blocked = guardMutation("payments");
      if (blocked) return blocked;

      const target = snapshot.payments.find((p) => p.id === paymentId);
      if (!target) return { ok: false, error: "Payment record not found." };
      if (!confirmUtr.trim() || confirmUtr.trim().length < 6) {
        return { ok: false, error: "Enter valid UTR confirmation reference." };
      }

      setSnapshot((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                status: "verified",
                submittedUtr: confirmUtr.trim(),
                reconciled: true,
              }
            : p,
        ),
        orders: prev.orders.map((o) =>
          o.id === target.orderId
            ? {
                ...o,
                paymentStatus: "verified",
                paidPaise: target.amountPaise,
              }
            : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.payments],
  );

  const markPaymentFailedOrReconciled = React.useCallback(
    (paymentId: string, reconciled: boolean): ActionResult => {
      const blocked = guardMutation("payments");
      if (blocked) return blocked;
      setSnapshot((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId ? { ...p, reconciled } : p,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const processDemoRefund = React.useCallback(
    (paymentId: string, amountPaise: number, reason: string): ActionResult => {
      const blocked = guardMutation("payments");
      if (blocked) return blocked;

      if (!reason.trim()) {
        return { ok: false, error: "Refund reason is required." };
      }

      const target = snapshot.payments.find((p) => p.id === paymentId);
      if (!target) return { ok: false, error: "Payment not found." };

      const check = validateRefundAmountPaise(target, amountPaise);
      if (!check.valid) return { ok: false, error: check.reason };

      const nextRefunded = target.refundedPaise + amountPaise;
      const nextStatus =
        nextRefunded >= target.amountPaise ? "refunded" : "partially_refunded";

      setSnapshot((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === paymentId
            ? { ...p, refundedPaise: nextRefunded, status: nextStatus }
            : p,
        ),
        orders: prev.orders.map((o) =>
          o.id === target.orderId
            ? {
                ...o,
                refundedPaise: nextRefunded,
                paymentStatus: nextStatus,
              }
            : o,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.payments],
  );

  const decideReturnRequest = React.useCallback(
    (params: {
      requestId: string;
      decision: "approved" | "rejected";
      approvedQty: number;
      restockDecision: AdminRestockDecision;
      note: string;
    }): ActionResult => {
      const blocked = guardMutation("orders");
      if (blocked) return blocked;

      const req = snapshot.returns.find((r) => r.id === params.requestId);
      if (!req) return { ok: false, error: "Request not found." };

      if (params.decision === "approved") {
        const qtyCheck = validateReturnApprovalQty(req, params.approvedQty);
        if (!qtyCheck.valid) return { ok: false, error: qtyCheck.reason };

        if (
          !isRestockDecisionAllowed(
            req.isDamagedOrExpired,
            params.restockDecision,
          )
        ) {
          return {
            ok: false,
            error:
              "Damaged or expired returns must not be restocked into sellable inventory.",
          };
        }
      }

      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      setSnapshot((prev) => ({
        ...prev,
        returns: prev.returns.map((r) =>
          r.id === params.requestId
            ? {
                ...r,
                status: params.decision,
                refundStatus:
                  params.decision === "approved" && r.refundAmountPaise > 0
                    ? "eligible"
                    : "not_applicable",
                restockDecision:
                  params.decision === "rejected"
                    ? "do_not_restock_damaged_expired"
                    : params.restockDecision,
                timeline: [
                  ...r.timeline,
                  {
                    timestamp,
                    note: `${params.decision.toUpperCase()} (${params.approvedQty} qty): ${params.note.trim() || "Reviewed in admin"}`,
                  },
                ],
              }
            : r,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.returns],
  );

  const addCustomerNote = React.useCallback(
    (customerId: string, note: string): ActionResult => {
      const blocked = guardMutation("customers");
      if (blocked) return blocked;
      if (!note.trim()) return { ok: false, error: "Note cannot be empty." };
      setSnapshot((prev) => ({
        ...prev,
        customers: prev.customers.map((c: AdminCustomerRecord) =>
          c.id === customerId ? { ...c, notes: [...c.notes, note.trim()] } : c,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const toggleCustomerStatus = React.useCallback(
    (customerId: string): ActionResult => {
      const blocked = guardMutation("customers");
      if (blocked) return blocked;
      setSnapshot((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId
            ? {
                ...c,
                status: c.status === "active" ? "suspended" : "active",
              }
            : c,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const updateKhataStatus = React.useCallback(
    (accountId: string, status: AdminKhataStatus): ActionResult => {
      const blocked = guardMutation("khata");
      if (blocked) return blocked;
      setSnapshot((prev) => ({
        ...prev,
        khataAccounts: prev.khataAccounts.map((acc) =>
          acc.id === accountId ? { ...acc, status } : acc,
        ),
      }));
      return { ok: true };
    },
    [guardMutation],
  );

  const updateKhataLimit = React.useCallback(
    (accountId: string, newLimitPaise: number): ActionResult => {
      const blocked = guardMutation("khata");
      if (blocked) return blocked;

      const acc = snapshot.khataAccounts.find((a) => a.id === accountId);
      if (!acc) return { ok: false, error: "Khata account not found." };

      const check = validateKhataLimitChange(
        newLimitPaise,
        acc.outstandingPaise,
      );
      if (!check.valid) return { ok: false, error: check.reason };

      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      setSnapshot((prev) => ({
        ...prev,
        khataAccounts: prev.khataAccounts.map((item) =>
          item.id === accountId
            ? {
                ...item,
                creditLimitPaise: newLimitPaise,
                transactions: [
                  ...item.transactions,
                  {
                    id: `kht-tx-${Date.now()}`,
                    timestamp,
                    kind: "limit_change",
                    amountPaise: newLimitPaise,
                    resultingBalancePaise: item.outstandingPaise,
                    note: `Limit updated (Available: ₹${Math.round(computeKhataAvailablePaise(newLimitPaise, item.outstandingPaise) / 100)})`,
                    verified: true,
                  },
                ],
              }
            : item,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.khataAccounts],
  );

  const recordKhataRepayment = React.useCallback(
    (accountId: string, amountPaise: number, note: string): ActionResult => {
      const blocked = guardMutation("khata");
      if (blocked) return blocked;

      const acc = snapshot.khataAccounts.find((a) => a.id === accountId);
      if (!acc) return { ok: false, error: "Khata account not found." };

      const check = validateKhataRepayment(acc.outstandingPaise, amountPaise);
      if (!check.valid) return { ok: false, error: check.reason };

      const nextOutstanding = acc.outstandingPaise - amountPaise;
      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");

      setSnapshot((prev) => ({
        ...prev,
        khataAccounts: prev.khataAccounts.map((item) =>
          item.id === accountId
            ? {
                ...item,
                outstandingPaise: nextOutstanding,
                transactions: [
                  ...item.transactions,
                  {
                    id: `kht-tx-${Date.now()}`,
                    timestamp,
                    kind: "repayment",
                    amountPaise: -amountPaise,
                    resultingBalancePaise: nextOutstanding,
                    note: note.trim() || "Verified demo Khata repayment",
                    verified: true,
                  },
                ],
              }
            : item,
        ),
      }));
      return { ok: true };
    },
    [guardMutation, snapshot.khataAccounts],
  );

  const value = React.useMemo<AdminOpsContextValue>(
    () => ({
      snapshot,
      canAccessModule,
      saveProduct,
      duplicateProduct,
      bulkUpdateProductStatus,
      applyBulkImportRows,
      applySpreadsheetPriceEdits,
      saveCategory,
      archiveCategory,
      saveBrand,
      archiveBrand,
      setInventoryMode,
      mutateInventory,
      transitionOrder,
      updateOrderPickedBatch,
      updateWeightedActuals,
      updateSubstitutionStatus,
      verifyManualUpiPayment,
      markPaymentFailedOrReconciled,
      processDemoRefund,
      decideReturnRequest,
      addCustomerNote,
      toggleCustomerStatus,
      updateKhataStatus,
      updateKhataLimit,
      recordKhataRepayment,
    }),
    [
      snapshot,
      canAccessModule,
      saveProduct,
      duplicateProduct,
      bulkUpdateProductStatus,
      applyBulkImportRows,
      applySpreadsheetPriceEdits,
      saveCategory,
      archiveCategory,
      saveBrand,
      archiveBrand,
      setInventoryMode,
      mutateInventory,
      transitionOrder,
      updateOrderPickedBatch,
      updateWeightedActuals,
      updateSubstitutionStatus,
      verifyManualUpiPayment,
      markPaymentFailedOrReconciled,
      processDemoRefund,
      decideReturnRequest,
      addCustomerNote,
      toggleCustomerStatus,
      updateKhataStatus,
      updateKhataLimit,
      recordKhataRepayment,
    ],
  );

  return (
    <AdminOpsContext.Provider value={value}>
      {children}
    </AdminOpsContext.Provider>
  );
}

export function useAdminOps(): AdminOpsContextValue {
  const ctx = React.useContext(AdminOpsContext);
  if (!ctx) {
    throw new Error("useAdminOps must be used inside AdminOpsProvider");
  }
  return ctx;
}
