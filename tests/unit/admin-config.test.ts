import { describe, expect, it } from "vitest";
import { getAdminConfigData } from "../../apps/admin/src/lib/adapters/config-adapter";
import {
  buildReportData,
  canRemoveOrDemoteStaff,
  canToggleFeatureModule,
  computeHexContrastRatio,
  doTimeRangesOverlap,
  exportReportToSafeCsv,
  isDuplicatePurchaseInward,
  reorderHomepageSections,
  reorderHomepageSectionsByDrop,
  validateBannerAsset,
  validateBrandingPublish,
  validateCouponConfig,
  validateDeliverySlot,
  validateDeliveryZone,
  validateExpenseEntry,
  validateHomepageSectionConfig,
  validateStoreSettings,
} from "../../apps/admin/src/lib/admin-config/helpers";
import { DEMO_ADMIN_CONFIG_SNAPSHOT } from "../../apps/admin/src/lib/data/demo-config";
import { DEMO_ADMIN_MERCHANT_CONFIG } from "../../apps/admin/src/lib/data/demo-admin";
import { DEMO_ADMIN_OPS_SNAPSHOT } from "../../apps/admin/src/lib/data/demo-ops";

describe("B3.10 Admin settings, theme, homepage, coupons, delivery, reports, modules & staff", () => {
  it("validates store settings & contrast-checked branding tokens", () => {
    expect(
      validateStoreSettings(DEMO_ADMIN_CONFIG_SNAPSHOT.storeSettings).valid,
    ).toBe(true);
    expect(
      validateStoreSettings({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.storeSettings,
        merchantName: "   ",
      }).valid,
    ).toBe(false);

    expect(computeHexContrastRatio("#18251F", "#F0FDF9")).toBeGreaterThan(10);
    expect(
      validateBrandingPublish(DEMO_ADMIN_CONFIG_SNAPSHOT.storefrontThemeDraft)
        .valid,
    ).toBe(true);
    expect(
      validateBrandingPublish({
        lightPalette: { background: "#FFFFFF", foreground: "#EEEEEE" },
      }).valid,
    ).toBe(false);
  });

  it("reorders homepage sections safely and rejects unsafe banner links/dates", () => {
    const movedUp = reorderHomepageSections(
      DEMO_ADMIN_CONFIG_SNAPSHOT.homepageDraft,
      "sec-cats",
      "up",
    );
    expect(movedUp[0]?.id).toBe("sec-cats");

    const dropped = reorderHomepageSectionsByDrop(
      DEMO_ADMIN_CONFIG_SNAPSHOT.homepageDraft,
      "sec-deals",
      "sec-hero",
    );
    expect(dropped[0]?.id).toBe("sec-deals");

    expect(
      validateHomepageSectionConfig({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.homepageDraft[0]!,
        viewAllHref: "javascript:alert(1)",
      }).valid,
    ).toBe(false);

    expect(
      validateBannerAsset({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.banners[0]!,
        startDate: "2027-02-01",
        endDate: "2027-01-01",
      }).valid,
    ).toBe(false);
  });

  it("enforces coupon bounds, delivery zone fees & overlapping slot checks", () => {
    expect(
      validateCouponConfig(DEMO_ADMIN_CONFIG_SNAPSHOT.coupons[0]!).valid,
    ).toBe(true);
    expect(
      validateCouponConfig({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.coupons[0]!,
        discountType: "percentage",
        discountValue: 95,
      }).valid,
    ).toBe(false);
    expect(
      validateCouponConfig({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.coupons[0]!,
        usageLimit: 1,
        perCustomerLimit: 5,
      }).valid,
    ).toBe(false);

    expect(
      validateDeliveryZone({
        ...DEMO_ADMIN_CONFIG_SNAPSHOT.deliveryZones[0]!,
        pincodes: [],
      }).valid,
    ).toBe(false);

    expect(doTimeRangesOverlap("10:00", "12:00", "11:00", "13:00")).toBe(true);
    expect(doTimeRangesOverlap("10:00", "12:00", "12:00", "14:00")).toBe(false);

    const overlappingSlot = validateDeliverySlot(
      {
        id: "slot-new",
        label: "Conflict Morning",
        fulfillmentType: "scheduled",
        startTime: "10:30",
        endTime: "11:30",
        capacity: 10,
        bookedCount: 0,
        active: true,
        respectOperatingHours: true,
        respectHolidays: true,
      },
      DEMO_ADMIN_CONFIG_SNAPSHOT.deliverySlots,
    );
    expect(overlappingSlot.valid).toBe(false);
  });

  it("prevents duplicate purchase inwarding, validates expenses & builds consistent safe CSV reports", () => {
    expect(
      isDuplicatePurchaseInward(
        DEMO_ADMIN_CONFIG_SNAPSHOT.purchases,
        "SUP-INV-2026-081",
        "v-p06-500",
      ),
    ).toBe(true);
    expect(
      isDuplicatePurchaseInward(
        DEMO_ADMIN_CONFIG_SNAPSHOT.purchases,
        "SUP-INV-NEW-99",
        "v-p06-500",
      ),
    ).toBe(false);

    expect(
      validateExpenseEntry({
        id: "e1",
        category: "packaging",
        amountPaise: -50,
        date: "2026-12-17",
        description: "Invalid",
        status: "recorded",
      }).valid,
    ).toBe(false);

    const salesReport = buildReportData(
      "sales",
      DEMO_ADMIN_OPS_SNAPSHOT,
      DEMO_ADMIN_CONFIG_SNAPSHOT,
    );
    expect(salesReport.rows.length).toBe(DEMO_ADMIN_OPS_SNAPSHOT.orders.length);
    const csv = exportReportToSafeCsv(salesReport);
    expect(csv).toContain("OKM-DEMO-1042");
  });

  it("enforces module dependencies, locked security controls & last-owner staff guard", () => {
    const secMod = DEMO_ADMIN_CONFIG_SNAPSHOT.featureModulesMeta.find(
      (m) => m.key === "security_core",
    )!;
    expect(
      canToggleFeatureModule(
        secMod,
        false,
        DEMO_ADMIN_CONFIG_SNAPSHOT.featureModulesMeta,
        DEMO_ADMIN_MERCHANT_CONFIG.modules,
      ).allowed,
    ).toBe(false);

    const catMod = DEMO_ADMIN_CONFIG_SNAPSHOT.featureModulesMeta.find(
      (m) => m.key === "catalog",
    )!;
    expect(
      canToggleFeatureModule(
        catMod,
        false,
        DEMO_ADMIN_CONFIG_SNAPSHOT.featureModulesMeta,
        DEMO_ADMIN_MERCHANT_CONFIG.modules,
      ).allowed,
    ).toBe(false);

    expect(
      canRemoveOrDemoteStaff(
        DEMO_ADMIN_CONFIG_SNAPSHOT.staffMembers,
        "stf-1",
        "manager",
        "active",
      ).allowed,
    ).toBe(false);
    expect(
      canRemoveOrDemoteStaff(
        DEMO_ADMIN_CONFIG_SNAPSHOT.staffMembers,
        "stf-3",
        "manager",
        "active",
      ).allowed,
    ).toBe(true);
  });

  it("blocks B3.10 demo config snapshot in unflagged production", () => {
    const prevEnv = process.env.NODE_ENV;
    const prevAllow = process.env.OKMART_ALLOW_DEMO_CATALOG;

    try {
      (process.env as Record<string, string | undefined>).NODE_ENV =
        "production";
      delete (process.env as Record<string, string | undefined>)
        .OKMART_ALLOW_DEMO_CATALOG;

      const prod = getAdminConfigData();
      expect(prod.isDemoMode).toBe(false);
      expect(prod.snapshot.coupons).toEqual([]);
      expect(prod.snapshot.deliveryZones).toEqual([]);
      expect(prod.snapshot.staffMembers).toEqual([]);

      (
        process.env as Record<string, string | undefined>
      ).OKMART_ALLOW_DEMO_CATALOG = "true";
      const demo = getAdminConfigData();
      expect(demo.isDemoMode).toBe(true);
      expect(demo.snapshot.coupons.length).toBeGreaterThan(0);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevEnv;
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
