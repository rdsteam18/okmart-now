import {
  computeAvailableStock,
  computeKhataAvailablePaise as sharedComputeKhataAvailablePaise,
} from "@okmart/domain";
import type {
  AdminBrandRecord,
  AdminCategoryNode,
  AdminInventoryLedgerEntry,
  AdminInventoryMode,
  AdminLedgerKind,
  AdminOrderLifecycleStatus,
  AdminOrderRecord,
  AdminPaymentRecord,
  AdminProductRecord,
  AdminRestockDecision,
  AdminReturnRequestRecord,
  BulkImportPreviewRow,
  BulkImportValidationSummary,
} from "./types";

export const MAX_BULK_IMPORT_ROWS = 500;
export const MAX_BULK_FILE_BYTES = 1_048_576; // 1 MiB

export function normalizeAdminSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidAdminImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/images/")) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return true;
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isSlugDuplicate(
  slug: string,
  items: { id: string; slug: string }[],
  ignoreId?: string,
): boolean {
  const normalized = normalizeAdminSlug(slug);
  if (!normalized) return false;
  return items.some(
    (item) =>
      item.id !== ignoreId && normalizeAdminSlug(item.slug) === normalized,
  );
}

export function wouldCreateCategoryCycle(
  categories: AdminCategoryNode[],
  categoryId: string,
  candidateParentId: string | null,
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === categoryId) return true;

  const parentMap = new Map<string, string | null>(
    categories.map((cat) => [cat.id, cat.parentId]),
  );

  let cursor: string | null | undefined = candidateParentId;
  const visited = new Set<string>([categoryId]);

  while (cursor) {
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = parentMap.get(cursor);
  }
  return false;
}

export function canArchiveCategory(
  categories: AdminCategoryNode[],
  products: AdminProductRecord[],
  categoryId: string,
): { allowed: boolean; reason?: string } {
  const hasChildren = categories.some((c) => c.parentId === categoryId);
  if (hasChildren) {
    return {
      allowed: false,
      reason: "Category has child subcategories. Reassign children first.",
    };
  }
  const hasActiveProducts = products.some(
    (p) => p.categoryId === categoryId && p.status !== "archived",
  );
  if (hasActiveProducts) {
    return {
      allowed: false,
      reason: "Category is linked to active/draft products.",
    };
  }
  return { allowed: true };
}

export function canArchiveBrand(
  products: AdminProductRecord[],
  brandId: string,
): { allowed: boolean; reason?: string } {
  const linked = products.some(
    (p) => p.brandId === brandId && p.status !== "archived",
  );
  if (linked) {
    return {
      allowed: false,
      reason: "Brand is linked to non-archived products.",
    };
  }
  return { allowed: true };
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) and quote per RFC 4180.
 */
export function prefixSafeCsvCell(rawValue: string | number): string {
  const str = String(rawValue ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportProductsToSafeCsv(
  products: AdminProductRecord[],
  categories: AdminCategoryNode[],
  brands: AdminBrandRecord[],
): string {
  const catMap = new Map(categories.map((c) => [c.id, c.slug]));
  const brandMap = new Map(brands.map((b) => [b.id, b.slug]));

  const headers = [
    "sku",
    "barcode",
    "name_en",
    "name_hi",
    "category_slug",
    "brand_slug",
    "status",
    "sale_type",
    "mrp_paise",
    "selling_price_paise",
    "stock_on_hand",
  ];

  const rows = [headers.map(prefixSafeCsvCell).join(",")];

  for (const product of products) {
    for (const variant of product.variants) {
      rows.push(
        [
          variant.sku,
          variant.barcode,
          product.name.en,
          product.name.hi,
          catMap.get(product.categoryId) ?? "",
          product.brandId ? (brandMap.get(product.brandId) ?? "") : "",
          product.status,
          product.saleType,
          variant.mrpPaise,
          variant.sellingPricePaise,
          variant.stockOnHand,
        ]
          .map(prefixSafeCsvCell)
          .join(","),
      );
    }
  }

  return rows.join("\n");
}

export function parseCsvLineStrict(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function parseCsvToMappedRecords(
  csvText: string,
  maxRows = MAX_BULK_IMPORT_ROWS,
): {
  headers: string[];
  records: Record<string, string>[];
  truncated: boolean;
} {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { headers: [], records: [], truncated: false };
  }

  const headers = parseCsvLineStrict(lines[0]!).map((h) => h.toLowerCase());
  const dataLines = lines.slice(1);
  const truncated = dataLines.length > maxRows;
  const bounded = dataLines.slice(0, maxRows);

  const records = bounded.map((line) => {
    const cells = parseCsvLineStrict(line);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = cells[idx] ?? "";
    });
    return rec;
  });

  return { headers, records, truncated };
}

export function detectDuplicateSkus(
  products: AdminProductRecord[],
  candidateSkus: string[],
  ignoreProductId?: string,
): string[] {
  const existingSkus = new Set<string>();
  for (const product of products) {
    if (product.id === ignoreProductId) continue;
    for (const variant of product.variants) {
      existingSkus.add(variant.sku.trim().toUpperCase());
    }
  }

  const seenInBatch = new Set<string>();
  const duplicates = new Set<string>();

  for (const rawSku of candidateSkus) {
    const sku = rawSku.trim().toUpperCase();
    if (!sku) continue;
    if (existingSkus.has(sku) || seenInBatch.has(sku)) {
      duplicates.add(rawSku.trim());
    }
    seenInBatch.add(sku);
  }

  return [...duplicates];
}

export function validateBulkCatalogRows(params: {
  records: Record<string, string>[];
  columnMap: {
    sku: string;
    nameEn: string;
    categorySlug: string;
    brandSlug: string;
    mrpPaise: string;
    sellingPricePaise: string;
    stockOnHand: string;
  };
  existingProducts: AdminProductRecord[];
  categories: AdminCategoryNode[];
  brands: AdminBrandRecord[];
  truncatedByLimit?: boolean;
}): BulkImportValidationSummary {
  const categorySlugs = new Set(
    params.categories.map((c) => normalizeAdminSlug(c.slug)),
  );
  const brandSlugs = new Set(
    params.brands.map((b) => normalizeAdminSlug(b.slug)),
  );

  const candidateSkus = params.records.map(
    (r) => r[params.columnMap.sku] ?? "",
  );
  const duplicateSet = new Set(
    detectDuplicateSkus(params.existingProducts, candidateSkus).map((s) =>
      s.toUpperCase(),
    ),
  );

  const previewRows: BulkImportPreviewRow[] = params.records.map((rec, i) => {
    const sku = (rec[params.columnMap.sku] ?? "").trim();
    const nameEn = (rec[params.columnMap.nameEn] ?? "").trim();
    const categorySlug = normalizeAdminSlug(
      rec[params.columnMap.categorySlug] ?? "",
    );
    const brandSlug = normalizeAdminSlug(rec[params.columnMap.brandSlug] ?? "");
    const mrpPaise = Number(rec[params.columnMap.mrpPaise] ?? "");
    const sellingPricePaise = Number(
      rec[params.columnMap.sellingPricePaise] ?? "",
    );
    const stockOnHand = Number(rec[params.columnMap.stockOnHand] ?? "0");

    const errors: string[] = [];
    if (!sku) errors.push("Missing SKU");
    if (sku && duplicateSet.has(sku.toUpperCase())) {
      errors.push(`Duplicate SKU (${sku})`);
    }
    if (!nameEn) errors.push("Missing English product name");
    if (!categorySlug || !categorySlugs.has(categorySlug)) {
      errors.push("Unknown category slug");
    }
    if (brandSlug && !brandSlugs.has(brandSlug)) {
      errors.push("Unknown brand slug");
    }
    if (!Number.isInteger(mrpPaise) || mrpPaise <= 0) {
      errors.push("MRP paise must be a positive integer");
    }
    if (!Number.isInteger(sellingPricePaise) || sellingPricePaise <= 0) {
      errors.push("Selling price paise must be a positive integer");
    }
    if (
      Number.isInteger(mrpPaise) &&
      Number.isInteger(sellingPricePaise) &&
      sellingPricePaise > mrpPaise
    ) {
      errors.push("Selling price cannot exceed MRP");
    }
    if (!Number.isInteger(stockOnHand) || stockOnHand < 0) {
      errors.push("Stock must be non-negative integer");
    }

    return {
      rowNumber: i + 1,
      sku,
      nameEn,
      categorySlug,
      brandSlug,
      mrpPaise: Number.isFinite(mrpPaise) ? mrpPaise : 0,
      sellingPricePaise: Number.isFinite(sellingPricePaise)
        ? sellingPricePaise
        : 0,
      stockOnHand: Number.isFinite(stockOnHand) ? stockOnHand : 0,
      errors,
    };
  });

  const validRows = previewRows.filter((r) => r.errors.length === 0).length;

  return {
    totalRows: previewRows.length,
    validRows,
    invalidRows: previewRows.length - validRows,
    duplicateSkus: [...duplicateSet],
    truncatedByLimit: Boolean(params.truncatedByLimit),
    rows: previewRows,
  };
}

export function computeVariantAvailable(
  stockOnHand: number,
  stockReserved: number,
): number {
  return computeAvailableStock(stockOnHand, stockReserved);
}

export function applyInventoryMutation(params: {
  product: AdminProductRecord;
  variantId: string;
  kind: AdminLedgerKind;
  quantityDelta: number;
  newPhysicalCount?: number;
  reason: string;
  batchNumber?: string;
  expiryDate?: string;
  inventoryMode: AdminInventoryMode;
  actorRole: string;
  timestamp: string;
}):
  | {
      ok: true;
      updatedProduct: AdminProductRecord;
      ledgerEntry: AdminInventoryLedgerEntry;
    }
  | { ok: false; error: string } {
  if (params.inventoryMode === "external_pos") {
    return {
      ok: false,
      error:
        "Inventory is controlled by external POS authority. Direct manual stock edits are disabled.",
    };
  }

  const trimmedReason = params.reason.trim();
  if (!trimmedReason) {
    return { ok: false, error: "Adjustment reason is required." };
  }

  const targetVariant = params.product.variants.find(
    (v) => v.id === params.variantId,
  );
  if (!targetVariant) {
    return { ok: false, error: "Variant not found." };
  }

  let nextOnHand = targetVariant.stockOnHand;
  let actualDelta = params.quantityDelta;

  if (params.kind === "count") {
    if (
      params.newPhysicalCount === undefined ||
      !Number.isInteger(params.newPhysicalCount) ||
      params.newPhysicalCount < 0
    ) {
      return {
        ok: false,
        error: "Physical count must be a non-negative integer.",
      };
    }
    actualDelta = params.newPhysicalCount - targetVariant.stockOnHand;
    nextOnHand = params.newPhysicalCount;
  } else {
    if (!Number.isInteger(params.quantityDelta)) {
      return { ok: false, error: "Quantity delta must be a whole integer." };
    }
    nextOnHand = targetVariant.stockOnHand + params.quantityDelta;
  }

  if (nextOnHand < 0) {
    return {
      ok: false,
      error: "Stock cannot drop below zero.",
    };
  }

  if (nextOnHand < targetVariant.stockReserved) {
    return {
      ok: false,
      error: `On-hand stock (${nextOnHand}) cannot be less than reserved stock (${targetVariant.stockReserved}).`,
    };
  }

  let nextBatches = targetVariant.batches;
  if (params.batchNumber && params.kind === "inward" && actualDelta > 0) {
    const existingBatch = nextBatches.find(
      (b) => b.batchNumber === params.batchNumber,
    );
    if (existingBatch) {
      nextBatches = nextBatches.map((b) =>
        b.batchNumber === params.batchNumber
          ? { ...b, quantity: b.quantity + actualDelta }
          : b,
      );
    } else {
      nextBatches = [
        ...nextBatches,
        {
          id: `batch-${Date.now()}`,
          batchNumber: params.batchNumber,
          expiryDate: params.expiryDate ?? "2027-06-30",
          quantity: actualDelta,
        },
      ];
    }
  } else if (params.kind === "recall" && params.batchNumber) {
    nextBatches = nextBatches.map((b) =>
      b.batchNumber === params.batchNumber ? { ...b, recalled: true } : b,
    );
  }

  const nextAvailable = computeVariantAvailable(
    nextOnHand,
    targetVariant.stockReserved,
  );

  const updatedProduct: AdminProductRecord = {
    ...params.product,
    variants: params.product.variants.map((v) =>
      v.id === params.variantId
        ? { ...v, stockOnHand: nextOnHand, batches: nextBatches }
        : v,
    ),
  };

  const ledgerEntry: AdminInventoryLedgerEntry = {
    id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: params.timestamp,
    productId: params.product.id,
    variantId: targetVariant.id,
    productName: params.product.name,
    variantLabel: targetVariant.label,
    kind: params.kind,
    delta: actualDelta,
    resultingOnHand: nextOnHand,
    resultingAvailable: nextAvailable,
    reason: trimmedReason,
    batchNumber: params.batchNumber,
    expiryDate: params.expiryDate,
    actorRole: params.actorRole,
  };

  return { ok: true, updatedProduct, ledgerEntry };
}

export const VALID_ORDER_TRANSITIONS: Record<
  AdminOrderLifecycleStatus,
  AdminOrderLifecycleStatus[]
> = {
  placed: ["accepted", "awaiting_payment", "cancelled"],
  awaiting_payment: ["accepted", "cancelled"],
  accepted: ["picking", "cancelled"],
  picking: ["packing", "cancelled"],
  packing: ["ready", "cancelled"],
  ready: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function canTransitionOrderStatus(
  from: AdminOrderLifecycleStatus,
  to: AdminOrderLifecycleStatus,
): boolean {
  return VALID_ORDER_TRANSITIONS[from].includes(to);
}

export function transitionOrderStatus(params: {
  order: AdminOrderRecord;
  nextStatus: AdminOrderLifecycleStatus;
  actor: string;
  note: string;
  timestamp: string;
}):
  { ok: true; updatedOrder: AdminOrderRecord } | { ok: false; error: string } {
  if (!canTransitionOrderStatus(params.order.status, params.nextStatus)) {
    return {
      ok: false,
      error: `Invalid transition from "${params.order.status}" to "${params.nextStatus}".`,
    };
  }

  const updatedOrder: AdminOrderRecord = {
    ...params.order,
    status: params.nextStatus,
    events: [
      ...params.order.events,
      {
        id: `evt-${Date.now()}`,
        timestamp: params.timestamp,
        status: params.nextStatus,
        note: params.note,
        actor: params.actor,
      },
    ],
  };

  return { ok: true, updatedOrder };
}

export function calculateRefundableRemainingPaise(
  payment: AdminPaymentRecord,
): number {
  if (
    payment.status !== "verified" &&
    payment.status !== "partially_refunded"
  ) {
    return 0;
  }
  return Math.max(0, payment.amountPaise - payment.refundedPaise);
}

export function validateRefundAmountPaise(
  payment: AdminPaymentRecord,
  amountPaise: number,
): { valid: boolean; reason?: string } {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    return {
      valid: false,
      reason: "Refund amount must be a positive integer.",
    };
  }
  const remaining = calculateRefundableRemainingPaise(payment);
  if (remaining <= 0) {
    return {
      valid: false,
      reason: "Payment has no verified refundable balance remaining.",
    };
  }
  if (amountPaise > remaining) {
    return {
      valid: false,
      reason: "Refund exceeds remaining eligible paid amount.",
    };
  }
  return { valid: true };
}

export function validateReturnApprovalQty(
  request: AdminReturnRequestRecord,
  qty: number,
): { valid: boolean; reason?: string } {
  if (!Number.isInteger(qty) || qty <= 0) {
    return { valid: false, reason: "Quantity must be at least 1." };
  }
  if (qty > request.eligibleQty) {
    return {
      valid: false,
      reason: `Approved quantity (${qty}) exceeds eligible quantity (${request.eligibleQty}).`,
    };
  }
  return { valid: true };
}

export function isRestockDecisionAllowed(
  isDamagedOrExpired: boolean,
  decision: AdminRestockDecision,
): boolean {
  if (isDamagedOrExpired && decision === "restock") {
    return false;
  }
  return true;
}

export function computeKhataAvailablePaise(
  creditLimitPaise: number,
  outstandingPaise: number,
): number {
  return sharedComputeKhataAvailablePaise(creditLimitPaise, outstandingPaise);
}

export function validateKhataLimitChange(
  newLimitPaise: number,
  outstandingPaise: number,
): { valid: boolean; reason?: string } {
  if (!Number.isInteger(newLimitPaise) || newLimitPaise < 0) {
    return { valid: false, reason: "Credit limit cannot be negative." };
  }
  if (newLimitPaise < outstandingPaise) {
    return {
      valid: false,
      reason:
        "New credit limit cannot be lower than current outstanding balance.",
    };
  }
  return { valid: true };
}

export function validateKhataRepayment(
  outstandingPaise: number,
  repaymentPaise: number,
): { valid: boolean; reason?: string } {
  if (!Number.isInteger(repaymentPaise) || repaymentPaise <= 0) {
    return { valid: false, reason: "Repayment must be positive." };
  }
  if (repaymentPaise > outstandingPaise) {
    return {
      valid: false,
      reason: "Repayment cannot exceed current outstanding balance.",
    };
  }
  return { valid: true };
}
