import {
  sanitizeAssetRef,
  sanitizeHexColor,
  type ThemeConfigInput,
} from "@okmart/ui";
import { formatAdminInrFromPaise } from "../admin/helpers";
import type { AdminModuleFlags } from "../admin/types";
import {
  computeVariantAvailable,
  prefixSafeCsvCell,
} from "../admin-ops/helpers";
import type { AdminOpsSnapshot } from "../admin-ops/types";
import type {
  AdminBannerRecord,
  AdminConfigSnapshot,
  AdminCouponRecord,
  AdminDeliverySlotRecord,
  AdminDeliveryZoneRecord,
  AdminExpenseRecord,
  AdminFeatureModuleMeta,
  AdminHomepageSectionConfig,
  AdminPurchaseEntryRecord,
  AdminReportTypeId,
  AdminStaffMemberRecord,
  AdminStoreSettings,
} from "./types";

function hexChannelLuminance(hex: string): number {
  const clean = sanitizeHexColor(hex, "#000000").slice(1);
  const parts = [0, 2, 4].map((idx) => {
    const v = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * parts[0]! + 0.7152 * parts[1]! + 0.0722 * parts[2]!;
}

export function computeHexContrastRatio(hexA: string, hexB: string): number {
  const l1 = hexChannelLuminance(hexA);
  const l2 = hexChannelLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export function validateBrandingPublish(config: ThemeConfigInput): {
  valid: boolean;
  ratioLight: number;
  ratioDark: number;
  reason?: string;
} {
  const lightBg = config.lightPalette?.background ?? "#F0FDF9";
  const lightFg = config.lightPalette?.foreground ?? "#18251F";
  const darkBg = config.darkPalette?.background ?? "#101816";
  const darkFg = config.darkPalette?.foreground ?? "#F1F5F3";

  const ratioLight = computeHexContrastRatio(lightFg, lightBg);
  const ratioDark = computeHexContrastRatio(darkFg, darkBg);

  if (ratioLight < 4.5) {
    return {
      valid: false,
      ratioLight,
      ratioDark,
      reason: `Light background/foreground contrast (${ratioLight}:1) is below 4.5:1 WCAG AA minimum.`,
    };
  }
  if (ratioDark < 4.5) {
    return {
      valid: false,
      ratioLight,
      ratioDark,
      reason: `Dark background/foreground contrast (${ratioDark}:1) is below 4.5:1 WCAG AA minimum.`,
    };
  }
  return { valid: true, ratioLight, ratioDark };
}

export function validateStoreSettings(settings: AdminStoreSettings): {
  valid: boolean;
  reason?: string;
} {
  if (!settings.merchantName.trim()) {
    return { valid: false, reason: "Merchant name is required." };
  }
  if (!Number.isInteger(settings.minOrderPaise) || settings.minOrderPaise < 0) {
    return {
      valid: false,
      reason: "Minimum order must be a non-negative integer (paise).",
    };
  }
  if (
    !Number.isInteger(settings.rainSurgeFeePaise) ||
    settings.rainSurgeFeePaise < 0
  ) {
    return {
      valid: false,
      reason: "Rain/surge fee must be non-negative integer paise.",
    };
  }
  return { valid: true };
}

export function isValidDestinationHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function reorderHomepageSections(
  sections: AdminHomepageSectionConfig[],
  sectionId: string,
  direction: "up" | "down",
): AdminHomepageSectionConfig[] {
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((s) => s.id === sectionId);
  if (idx < 0) return sorted;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return sorted;
  const copy = [...sorted];
  const cur = copy[idx]!;
  const tar = copy[swapIdx]!;
  copy[idx] = { ...tar, order: idx + 1 };
  copy[swapIdx] = { ...cur, order: swapIdx + 1 };
  return copy;
}

export function reorderHomepageSectionsByDrop(
  sections: AdminHomepageSectionConfig[],
  draggedId: string,
  targetId: string,
): AdminHomepageSectionConfig[] {
  if (draggedId === targetId) return sections;
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const fromIdx = sorted.findIndex((s) => s.id === draggedId);
  const toIdx = sorted.findIndex((s) => s.id === targetId);
  if (fromIdx < 0 || toIdx < 0) return sorted;
  const copy = [...sorted];
  const [moved] = copy.splice(fromIdx, 1);
  if (!moved) return sorted;
  copy.splice(toIdx, 0, moved);
  return copy.map((item, idx) => ({ ...item, order: idx + 1 }));
}

export function validateHomepageSectionConfig(
  section: AdminHomepageSectionConfig,
): { valid: boolean; reason?: string } {
  if (!section.title.en.trim()) {
    return { valid: false, reason: "English section title is required." };
  }
  if (
    !Number.isInteger(section.itemLimit) ||
    section.itemLimit < 1 ||
    section.itemLimit > 24
  ) {
    return { valid: false, reason: "Item limit must be between 1 and 24." };
  }
  if (section.viewAllHref && !isValidDestinationHref(section.viewAllHref)) {
    return {
      valid: false,
      reason: "Destination href must be an internal path or HTTPS URL.",
    };
  }
  return { valid: true };
}

export function validateBannerAsset(banner: AdminBannerRecord): {
  valid: boolean;
  reason?: string;
} {
  if (!banner.title.en.trim()) {
    return { valid: false, reason: "Banner English heading is required." };
  }
  if (!sanitizeAssetRef(banner.desktopImageUrl)) {
    return { valid: false, reason: "Invalid desktop image reference." };
  }
  if (banner.mobileImageUrl && !sanitizeAssetRef(banner.mobileImageUrl)) {
    return { valid: false, reason: "Invalid mobile image reference." };
  }
  if (!isValidDestinationHref(banner.destinationHref)) {
    return {
      valid: false,
      reason: "Destination link must be internal path or HTTPS URL.",
    };
  }
  if (banner.startDate && banner.endDate && banner.startDate > banner.endDate) {
    return {
      valid: false,
      reason: "Banner start date cannot be after end date.",
    };
  }
  return { valid: true };
}

export function validateCouponConfig(coupon: AdminCouponRecord): {
  valid: boolean;
  reason?: string;
} {
  if (!coupon.code.trim() || !/^[A-Z0-9_-]{3,24}$/.test(coupon.code.trim())) {
    return {
      valid: false,
      reason: "Coupon code must be 3–24 uppercase alphanumeric chars.",
    };
  }
  if (!Number.isInteger(coupon.discountValue) || coupon.discountValue <= 0) {
    return { valid: false, reason: "Discount must be positive." };
  }
  if (coupon.discountType === "percentage" && coupon.discountValue > 80) {
    return {
      valid: false,
      reason: "Percentage discount cannot exceed 80%.",
    };
  }
  if (coupon.minOrderPaise < 0 || coupon.maxDiscountPaise < 0) {
    return { valid: false, reason: "Thresholds cannot be negative." };
  }
  if (coupon.usageLimit < coupon.perCustomerLimit) {
    return {
      valid: false,
      reason: "Total usage limit cannot be below per-customer limit.",
    };
  }
  if (coupon.startDate && coupon.endDate && coupon.startDate > coupon.endDate) {
    return {
      valid: false,
      reason: "Coupon expiry date must be on or after start date.",
    };
  }
  return { valid: true };
}

export function validateDeliveryZone(zone: AdminDeliveryZoneRecord): {
  valid: boolean;
  reason?: string;
} {
  if (!zone.name.trim()) {
    return { valid: false, reason: "Zone name is required." };
  }
  if (
    zone.fixedFeePaise < 0 ||
    zone.smallCartFeePaise < 0 ||
    zone.minOrderPaise < 0
  ) {
    return {
      valid: false,
      reason: "Zone fees and minimums cannot be negative.",
    };
  }
  if (zone.zoneType === "pincode" && zone.pincodes.length === 0) {
    return {
      valid: false,
      reason: "At least one valid pincode is required for pincode zones.",
    };
  }
  return { valid: true };
}

export function doTimeRangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function validateDeliverySlot(
  slot: AdminDeliverySlotRecord,
  existingSlots: AdminDeliverySlotRecord[],
): { valid: boolean; reason?: string } {
  if (!slot.label.trim()) {
    return { valid: false, reason: "Slot label is required." };
  }
  if (slot.startTime >= slot.endTime) {
    return {
      valid: false,
      reason: "Slot start time must be strictly before end time.",
    };
  }
  if (!Number.isInteger(slot.capacity) || slot.capacity <= 0) {
    return {
      valid: false,
      reason: "Slot capacity must be a positive integer.",
    };
  }
  const overlapping = existingSlots.some(
    (other) =>
      other.id !== slot.id &&
      other.active &&
      slot.active &&
      other.fulfillmentType === slot.fulfillmentType &&
      doTimeRangesOverlap(
        slot.startTime,
        slot.endTime,
        other.startTime,
        other.endTime,
      ),
  );
  if (overlapping) {
    return {
      valid: false,
      reason: `Overlaps existing active ${slot.fulfillmentType} delivery slot.`,
    };
  }
  return { valid: true };
}

export function isDuplicatePurchaseInward(
  existing: AdminPurchaseEntryRecord[],
  invoiceRef: string,
  variantId: string,
): boolean {
  const cleanRef = invoiceRef.trim().toLowerCase();
  if (!cleanRef) return false;
  return existing.some(
    (p) =>
      p.invoiceRef.trim().toLowerCase() === cleanRef &&
      p.variantId === variantId &&
      p.stockInwarded,
  );
}

export function validateExpenseEntry(exp: AdminExpenseRecord): {
  valid: boolean;
  reason?: string;
} {
  if (!Number.isInteger(exp.amountPaise) || exp.amountPaise <= 0) {
    return { valid: false, reason: "Expense amount (paise) must be positive." };
  }
  if (!exp.description.trim()) {
    return { valid: false, reason: "Description is required." };
  }
  return { valid: true };
}

export function canToggleFeatureModule(
  meta: AdminFeatureModuleMeta,
  nextEnabled: boolean,
  allMeta: AdminFeatureModuleMeta[],
  currentFlags: AdminModuleFlags,
): { allowed: boolean; reason?: string } {
  if (meta.lockedMandatory) {
    return {
      allowed: false,
      reason:
        "Security, authentication, RBAC, validation, and audit logging cannot be disabled.",
    };
  }
  if (meta.releaseVersion !== "V1") {
    return {
      allowed: false,
      reason: `${meta.label} is a planned ${meta.releaseVersion} feature and cannot be activated in V1.`,
    };
  }
  if (nextEnabled) {
    const missingDep = meta.dependsOn.find((dep) => !currentFlags[dep]);
    if (missingDep) {
      return {
        allowed: false,
        reason: `Requires "${missingDep}" module to be enabled first.`,
      };
    }
  } else {
    const dependents = allMeta.filter(
      (other) =>
        other.releaseVersion === "V1" &&
        !other.lockedMandatory &&
        other.key !== meta.key &&
        other.dependsOn.includes(meta.key as keyof AdminModuleFlags) &&
        currentFlags[other.key as keyof AdminModuleFlags],
    );
    if (dependents.length > 0) {
      return {
        allowed: false,
        reason: `Required by active module(s): ${dependents.map((d) => d.label).join(", ")}.`,
      };
    }
  }
  return { allowed: true };
}

export function canRemoveOrDemoteStaff(
  staffList: AdminStaffMemberRecord[],
  targetId: string,
  nextRoleId?: string,
  nextStatus?: string,
): { allowed: boolean; reason?: string } {
  const target = staffList.find((s) => s.id === targetId);
  if (!target) return { allowed: false, reason: "Staff record not found." };

  const activeOwners = staffList.filter(
    (s) => s.roleId === "owner" && s.status === "active",
  );
  const wouldStopBeingActiveOwner =
    target.roleId === "owner" &&
    target.status === "active" &&
    ((nextRoleId !== undefined && nextRoleId !== "owner") ||
      (nextStatus !== undefined && nextStatus !== "active") ||
      (nextRoleId === undefined && nextStatus === undefined));

  if (wouldStopBeingActiveOwner && activeOwners.length <= 1) {
    return {
      allowed: false,
      reason: "Cannot demote, suspend, or remove the last active Owner.",
    };
  }
  return { allowed: true };
}

export interface GeneratedReportTable {
  title: string;
  summaryText: string;
  columns: string[];
  rows: (string | number)[][];
}

export function buildReportData(
  reportId: AdminReportTypeId,
  ops: AdminOpsSnapshot,
  cfg: AdminConfigSnapshot,
): GeneratedReportTable {
  switch (reportId) {
    case "sales": {
      const total = ops.orders.reduce((s, o) => s + o.totalPaise, 0);
      return {
        title: "Sales Summary (Demo)",
        summaryText: `Total across ${ops.orders.length} demo order(s): ${formatAdminInrFromPaise(total)}`,
        columns: ["Order Ref", "Date", "Status", "Method", "Total"],
        rows: ops.orders.map((o) => [
          o.reference,
          o.createdAt,
          o.status,
          o.paymentMethod.toUpperCase(),
          formatAdminInrFromPaise(o.totalPaise),
        ]),
      };
    }
    case "orders":
      return {
        title: "Order Fulfillment Report (Demo)",
        summaryText: `${ops.orders.length} synthetic order(s) tracked`,
        columns: ["Reference", "Customer", "Fulfillment", "Status", "Total"],
        rows: ops.orders.map((o) => [
          o.reference,
          o.customerName,
          o.fulfillmentMethod,
          o.status,
          formatAdminInrFromPaise(o.totalPaise),
        ]),
      };
    case "product_perf":
      return {
        title: "Product Catalog & Stock Report (Demo)",
        summaryText: `${ops.products.length} products tracked`,
        columns: ["Product", "Status", "Variants", "Selling Range"],
        rows: ops.products.map((p) => [
          p.name.en,
          p.status,
          p.variants.length,
          p.variants[0]
            ? formatAdminInrFromPaise(p.variants[0].sellingPricePaise)
            : "—",
        ]),
      };
    case "category_perf":
      return {
        title: "Category Distribution (Demo)",
        summaryText: `${ops.categories.length} configured categories`,
        columns: ["Category", "Slug", "Product Count", "Visible"],
        rows: ops.categories.map((c) => [
          c.name.en,
          c.slug,
          ops.products.filter((p) => p.categoryId === c.id).length,
          c.visible ? "Yes" : "No",
        ]),
      };
    case "inventory":
    case "low_stock": {
      const variants = ops.products.flatMap((p) =>
        p.variants.map((v) => ({
          product: p.name.en,
          sku: v.sku,
          onHand: v.stockOnHand,
          reserved: v.stockReserved,
          avail: computeVariantAvailable(v.stockOnHand, v.stockReserved),
          threshold: v.lowStockThreshold,
        })),
      );
      const shown =
        reportId === "low_stock"
          ? variants.filter((v) => v.avail <= v.threshold)
          : variants;
      return {
        title:
          reportId === "low_stock"
            ? "Low & Out-of-Stock Alert Report (Demo)"
            : "Inventory Stock Valuation Snapshot (Demo)",
        summaryText: `${shown.length} variant row(s)`,
        columns: ["Product", "SKU", "On Hand", "Reserved", "Available"],
        rows: shown.map((v) => [
          v.product,
          v.sku,
          v.onHand,
          v.reserved,
          v.avail,
        ]),
      };
    }
    case "expiry": {
      const batches = ops.products.flatMap((p) =>
        p.variants.flatMap((v) =>
          v.batches.map((b) => [
            p.name.en,
            v.sku,
            b.batchNumber,
            b.expiryDate,
            b.quantity,
          ]),
        ),
      );
      return {
        title: "Batch & Expiry Tracking Report (Demo)",
        summaryText: `${batches.length} active tracked batch(es)`,
        columns: ["Product", "SKU", "Batch", "Expiry Date", "Quantity"],
        rows: batches,
      };
    }
    case "stock_movements":
      return {
        title: "Inventory Movement Ledger (Demo)",
        summaryText: `${ops.ledger.length} immutable ledger movement(s)`,
        columns: ["Time", "Type", "Item", "Delta", "Reason"],
        rows: ops.ledger.map((l) => [
          l.timestamp,
          l.kind,
          `${l.productName.en} (${l.variantLabel})`,
          l.delta,
          l.reason,
        ]),
      };
    case "payment_reconciliation":
    case "refunds": {
      const shown =
        reportId === "refunds"
          ? ops.payments.filter((p) => p.refundedPaise > 0)
          : ops.payments;
      return {
        title:
          reportId === "refunds"
            ? "Refunds Summary (Demo)"
            : "Payment Reconciliation Report (Demo)",
        summaryText: `${shown.length} payment record(s)`,
        columns: ["Ref", "Order", "Method", "Status", "Amount", "Refunded"],
        rows: shown.map((p) => [
          p.reference,
          p.orderReference,
          p.method.toUpperCase(),
          p.status,
          formatAdminInrFromPaise(p.amountPaise),
          formatAdminInrFromPaise(p.refundedPaise),
        ]),
      };
    }
    case "khata_balances":
      return {
        title: "Khata Credit Balances (Demo)",
        summaryText: `${ops.khataAccounts.length} customer credit account(s)`,
        columns: ["Customer", "Status", "Limit", "Outstanding", "Due Date"],
        rows: ops.khataAccounts.map((k) => [
          k.customerName,
          k.status,
          formatAdminInrFromPaise(k.creditLimitPaise),
          formatAdminInrFromPaise(k.outstandingPaise),
          k.dueDate,
        ]),
      };
    case "khata_transactions": {
      const txs = ops.khataAccounts.flatMap((k) =>
        k.transactions.map((tx) => [
          k.customerName,
          tx.timestamp,
          tx.kind,
          formatAdminInrFromPaise(Math.abs(tx.amountPaise)),
          tx.note,
        ]),
      );
      return {
        title: "Khata Transaction History (Demo)",
        summaryText: `${txs.length} immutable credit entry/entries`,
        columns: ["Customer", "Time", "Type", "Amount", "Note"],
        rows: txs,
      };
    }
    case "purchases":
      return {
        title: "Supplier Purchase Entries (Demo)",
        summaryText: `${cfg.purchases.length} purchase entry/entries`,
        columns: ["Invoice", "Supplier", "Item", "Qty", "Unit Cost"],
        rows: cfg.purchases.map((p) => [
          p.invoiceRef,
          p.supplierName,
          p.productName,
          p.quantity,
          formatAdminInrFromPaise(p.unitCostPaise),
        ]),
      };
    case "expenses":
      return {
        title: "Operational Expense Summary (Demo)",
        summaryText: `Total: ${formatAdminInrFromPaise(cfg.expenses.reduce((s, e) => (e.status !== "voided" ? s + e.amountPaise : s), 0))} (Non-statutory operational log)`,
        columns: ["Date", "Category", "Description", "Status", "Amount"],
        rows: cfg.expenses.map((e) => [
          e.date,
          e.category,
          e.description,
          e.status,
          formatAdminInrFromPaise(e.amountPaise),
        ]),
      };
    case "gst_summary":
      return {
        title: "GST Configuration Summary (Demo)",
        summaryText: cfg.storeSettings.gstEnabled
          ? "GST breakdown enabled per catalog slab (official GST invoices generate in B4)"
          : "GST disabled in Store Settings",
        columns: ["Product", "HSN", "Configured Slab", "Sample Order Count"],
        rows: ops.products.map((p) => [
          p.name.en,
          p.hsnCode || "Unconfigured",
          `${p.gstRatePercent ?? 0}%`,
          p.referencedInOrders ? "Referenced" : "0",
        ]),
      };
  }
}

export function exportReportToSafeCsv(report: GeneratedReportTable): string {
  const lines = [
    report.columns.map(prefixSafeCsvCell).join(","),
    ...report.rows.map((r) => r.map(prefixSafeCsvCell).join(",")),
  ];
  return lines.join("\n");
}
