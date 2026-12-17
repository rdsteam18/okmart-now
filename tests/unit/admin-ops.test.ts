import { describe, expect, it } from "vitest";
import { getAdminOpsData } from "../../apps/admin/src/lib/adapters/ops-adapter";
import {
  applyInventoryMutation,
  calculateRefundableRemainingPaise,
  canArchiveBrand,
  canArchiveCategory,
  canTransitionOrderStatus,
  computeKhataAvailablePaise,
  computeVariantAvailable,
  detectDuplicateSkus,
  exportProductsToSafeCsv,
  isRestockDecisionAllowed,
  isSlugDuplicate,
  isValidAdminImageUrl,
  parseCsvToMappedRecords,
  prefixSafeCsvCell,
  transitionOrderStatus,
  validateBulkCatalogRows,
  validateKhataLimitChange,
  validateKhataRepayment,
  validateRefundAmountPaise,
  validateReturnApprovalQty,
  wouldCreateCategoryCycle,
} from "../../apps/admin/src/lib/admin-ops/helpers";
import { DEMO_ADMIN_OPS_SNAPSHOT } from "../../apps/admin/src/lib/data/demo-ops";

describe("B3.9 Admin catalog, bulk import, inventory, orders, refunds & Khata logic", () => {
  it("validates slugs, image URLs, category cycles & archive dependencies", () => {
    expect(isValidAdminImageUrl("/images/demo/milk.png")).toBe(true);
    expect(isValidAdminImageUrl("https://cdn.example.com/item.webp")).toBe(
      true,
    );
    expect(isValidAdminImageUrl("javascript:alert(1)")).toBe(false);

    expect(
      isSlugDuplicate("fresh-produce", DEMO_ADMIN_OPS_SNAPSHOT.categories),
    ).toBe(true);
    expect(
      wouldCreateCategoryCycle(
        DEMO_ADMIN_OPS_SNAPSHOT.categories,
        "cat-produce",
        "cat-herbs",
      ),
    ).toBe(true);
    expect(
      wouldCreateCategoryCycle(
        DEMO_ADMIN_OPS_SNAPSHOT.categories,
        "cat-dairy",
        "cat-produce",
      ),
    ).toBe(false);

    const catArchive = canArchiveCategory(
      DEMO_ADMIN_OPS_SNAPSHOT.categories,
      DEMO_ADMIN_OPS_SNAPSHOT.products,
      "cat-produce",
    );
    expect(catArchive.allowed).toBe(false);

    const brandArchive = canArchiveBrand(
      DEMO_ADMIN_OPS_SNAPSHOT.products,
      "brand-dairypure",
    );
    expect(brandArchive.allowed).toBe(false);
  });

  it("detects duplicate SKUs, blocks invalid bulk rows & sanitizes CSV exports against formula injection", () => {
    const dupes = detectDuplicateSkus(DEMO_ADMIN_OPS_SNAPSHOT.products, [
      "okm-tom-500",
      "OKM-UNIQUE-1",
      "OKM-UNIQUE-1",
    ]);
    expect(dupes).toContain("okm-tom-500");
    expect(dupes).toContain("OKM-UNIQUE-1");

    expect(prefixSafeCsvCell("=CMD|' /C calc'!A0")).toBe(
      `"'=CMD|' /C calc'!A0"`,
    );
    expect(prefixSafeCsvCell("+SUM(1,2)")).toBe(`"'+SUM(1,2)"`);

    const exported = exportProductsToSafeCsv(
      DEMO_ADMIN_OPS_SNAPSHOT.products,
      DEMO_ADMIN_OPS_SNAPSHOT.categories,
      DEMO_ADMIN_OPS_SNAPSHOT.brands,
    );
    expect(exported).toContain(`"OKM-TOM-500"`);

    const csv = [
      "sku,name_en,category_slug,brand_slug,mrp_paise,selling_price_paise,stock_on_hand",
      "OKM-NEW-101,Valid Pulse Pack,grocery-staples,harvestgold-demo,12000,11000,10",
      "OKM-TOM-500,Dup Item,unknown-cat,,1000,1500,-1",
    ].join("\n");
    const parsed = parseCsvToMappedRecords(csv);
    const summary = validateBulkCatalogRows({
      records: parsed.records,
      columnMap: {
        sku: "sku",
        nameEn: "name_en",
        categorySlug: "category_slug",
        brandSlug: "brand_slug",
        mrpPaise: "mrp_paise",
        sellingPricePaise: "selling_price_paise",
        stockOnHand: "stock_on_hand",
      },
      existingProducts: DEMO_ADMIN_OPS_SNAPSHOT.products,
      categories: DEMO_ADMIN_OPS_SNAPSHOT.categories,
      brands: DEMO_ADMIN_OPS_SNAPSHOT.brands,
    });

    expect(summary.validRows).toBe(1);
    expect(summary.invalidRows).toBe(1);
    expect(summary.duplicateSkus).toContain("OKM-TOM-500");
  });

  it("enforces non-negative stock, reserved floor, POS authority & immutable ledger entries", () => {
    const milk = DEMO_ADMIN_OPS_SNAPSHOT.products.find((p) => p.id === "p-06")!;
    expect(computeVariantAvailable(18, 2)).toBe(16);

    const posBlocked = applyInventoryMutation({
      product: milk,
      variantId: "v-p06-500",
      kind: "inward",
      quantityDelta: 5,
      reason: "Test",
      inventoryMode: "external_pos",
      actorRole: "Owner",
      timestamp: "2026-12-17 12:00",
    });
    expect(posBlocked.ok).toBe(false);

    const belowReserved = applyInventoryMutation({
      product: milk,
      variantId: "v-p06-500",
      kind: "writeoff",
      quantityDelta: -17,
      reason: "Would breach 2 reserved",
      inventoryMode: "independent",
      actorRole: "Owner",
      timestamp: "2026-12-17 12:00",
    });
    expect(belowReserved.ok).toBe(false);

    const validInward = applyInventoryMutation({
      product: milk,
      variantId: "v-p06-500",
      kind: "inward",
      quantityDelta: 10,
      reason: "Evening dairy supply",
      batchNumber: "BATCH-MLK-NEW",
      expiryDate: "2026-12-22",
      inventoryMode: "independent",
      actorRole: "Owner",
      timestamp: "2026-12-17 12:05",
    });
    expect(validInward.ok).toBe(true);
    if (validInward.ok) {
      expect(validInward.ledgerEntry.resultingOnHand).toBe(28);
      expect(validInward.ledgerEntry.resultingAvailable).toBe(26);
    }
  });

  it("enforces valid order transitions independently of payment status", () => {
    const packingOrder = DEMO_ADMIN_OPS_SNAPSHOT.orders.find(
      (o) => o.reference === "OKM-DEMO-1042",
    )!;
    expect(canTransitionOrderStatus("packing", "ready")).toBe(true);
    expect(canTransitionOrderStatus("placed", "delivered")).toBe(false);

    const moved = transitionOrderStatus({
      order: packingOrder,
      nextStatus: "ready",
      actor: "Order Packer",
      note: "Packed for dispatch",
      timestamp: "2026-12-17 12:15",
    });
    expect(moved.ok).toBe(true);
    if (moved.ok) {
      expect(moved.updatedOrder.status).toBe("ready");
      expect(moved.updatedOrder.paymentStatus).toBe(packingOrder.paymentStatus);
    }
  });

  it("enforces refund caps, return quantity bounds & damaged restock restrictions", () => {
    const paid = DEMO_ADMIN_OPS_SNAPSHOT.payments.find(
      (p) => p.orderReference === "OKM-DEMO-1031",
    )!;
    expect(calculateRefundableRemainingPaise(paid)).toBe(24400);
    expect(validateRefundAmountPaise(paid, 25000).valid).toBe(false);
    expect(validateRefundAmountPaise(paid, 6200).valid).toBe(true);

    const ret = DEMO_ADMIN_OPS_SNAPSHOT.returns.find(
      (r) => r.id === "ret-demo-1",
    )!;
    expect(validateReturnApprovalQty(ret, 3).valid).toBe(false);
    expect(validateReturnApprovalQty(ret, 1).valid).toBe(true);
    expect(isRestockDecisionAllowed(true, "restock")).toBe(false);
    expect(
      isRestockDecisionAllowed(true, "do_not_restock_damaged_expired"),
    ).toBe(true);
  });

  it("calculates Khata balances & gates unflagged production ops fixtures", () => {
    expect(computeKhataAvailablePaise(250000, 50000)).toBe(200000);
    expect(validateKhataLimitChange(40000, 50000).valid).toBe(false);
    expect(validateKhataRepayment(50000, 60000).valid).toBe(false);
    expect(validateKhataRepayment(50000, 20000).valid).toBe(true);

    const prevNodeEnv = process.env.NODE_ENV;
    const prevAllow = process.env.OKMART_ALLOW_DEMO_CATALOG;

    try {
      (process.env as Record<string, string | undefined>).NODE_ENV =
        "production";
      delete (process.env as Record<string, string | undefined>)
        .OKMART_ALLOW_DEMO_CATALOG;

      const prod = getAdminOpsData();
      expect(prod.isDemoMode).toBe(false);
      expect(prod.snapshot.products).toEqual([]);
      expect(prod.snapshot.orders).toEqual([]);
      expect(prod.snapshot.khataAccounts).toEqual([]);

      (
        process.env as Record<string, string | undefined>
      ).OKMART_ALLOW_DEMO_CATALOG = "true";
      const allowed = getAdminOpsData();
      expect(allowed.isDemoMode).toBe(true);
      expect(allowed.snapshot.products.length).toBeGreaterThan(0);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV =
        prevNodeEnv;
      if (prevAllow === undefined) {
        delete (process.env as Record<string, string | undefined>)
          .OKMART_ALLOW_DEMO_CATALOG;
      } else {
        (
          process.env as Record<string, string | undefined>
        ).OKMART_ALLOW_DEMO_CATALOG = prevAllow;
      }
    }
  });
});
