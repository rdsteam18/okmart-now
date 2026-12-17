import { describe, expect, it } from "vitest";
import {
  countUnreadNotifications,
  filterAdminNavSearch,
  filterVisibleAdminNav,
  formatAdminInrFromPaise,
  getAdminLocalizedText,
  hasAdminPermission,
  moveWidgetOrder,
  sortAndFilterWidgets,
  toggleWidgetVisibility,
} from "../../apps/admin/src/lib/admin/helpers";
import { getAdminAdapterData } from "../../apps/admin/src/lib/adapters/admin-adapter";
import {
  ADMIN_DEMO_ROLES,
  ADMIN_NAV_ITEMS,
  DEMO_ADMIN_MERCHANT_CONFIG,
  DEMO_ADMIN_NOTIFICATIONS,
} from "../../apps/admin/src/lib/data/demo-admin";
import { getAdminDictionary } from "../../apps/admin/src/lib/i18n/dictionary";

describe("admin helpers, role visibility, and widget configuration", () => {
  it("formats INR paise accurately and strips trailing .00", () => {
    expect(formatAdminInrFromPaise(1845000)).toBe("₹18,450");
    expect(formatAdminInrFromPaise(65950)).toBe("₹659.50");
    expect(formatAdminInrFromPaise(0)).toBe("₹0");
  });

  it("resolves localized labels safely with fallback", () => {
    const label = { en: "Orders", hi: "ऑर्डर" };
    expect(getAdminLocalizedText(label, "en")).toBe("Orders");
    expect(getAdminLocalizedText(label, "hi")).toBe("ऑर्डर");
  });

  it("enforces role permissions and merchant module flags cleanly", () => {
    expect(
      hasAdminPermission({
        roleId: "owner",
        roles: ADMIN_DEMO_ROLES,
        required: "staff:manage",
      }),
    ).toBe(true);
    expect(
      hasAdminPermission({
        roleId: "packer",
        roles: ADMIN_DEMO_ROLES,
        required: "staff:manage",
      }),
    ).toBe(false);
    expect(
      hasAdminPermission({
        roleId: "packer",
        roles: ADMIN_DEMO_ROLES,
        required: "orders:manage",
      }),
    ).toBe(true);

    const packerItems = filterVisibleAdminNav({
      items: ADMIN_NAV_ITEMS,
      roleId: "packer",
      roles: ADMIN_DEMO_ROLES,
      modules: DEMO_ADMIN_MERCHANT_CONFIG.modules,
    });
    const packerIds = packerItems.map((i) => i.id);

    expect(packerIds).toContain("dashboard");
    expect(packerIds).toContain("orders");
    expect(packerIds).toContain("inventory");
    expect(packerIds).not.toContain("staff");
    expect(packerIds).not.toContain("khata");

    const disabledKhata = filterVisibleAdminNav({
      items: ADMIN_NAV_ITEMS,
      roleId: "owner",
      roles: ADMIN_DEMO_ROLES,
      modules: { ...DEMO_ADMIN_MERCHANT_CONFIG.modules, khata: false },
    });
    expect(disabledKhata.map((i) => i.id)).not.toContain("khata");
  });

  it("filters global module search cleanly across visible items", () => {
    const dict = getAdminDictionary("en");
    const visible = filterVisibleAdminNav({
      items: ADMIN_NAV_ITEMS,
      roleId: "owner",
      roles: ADMIN_DEMO_ROLES,
      modules: DEMO_ADMIN_MERCHANT_CONFIG.modules,
    });

    const matches = filterAdminNavSearch(visible, "khata", dict.nav);
    expect(matches.map((m) => m.id)).toContain("khata");
    expect(filterAdminNavSearch(visible, "nonexistent-xyz", dict.nav)).toEqual(
      [],
    );
  });

  it("toggles widget visibility and reorders widgets deterministically", () => {
    const base = DEMO_ADMIN_MERCHANT_CONFIG.defaultWidgets;
    const hiddenRev = toggleWidgetVisibility(base, "today_revenue");
    expect(
      sortAndFilterWidgets(hiddenRev).find((w) => w.id === "today_revenue")
        ?.visible,
    ).toBe(false);

    const movedUp = moveWidgetOrder(base, "total_orders", "up");
    const sorted = [...movedUp].sort((a, b) => a.order - b.order);
    expect(sorted[0]?.id).toBe("total_orders");
    expect(sorted[1]?.id).toBe("today_revenue");
  });

  it("counts unread notifications and excludes demo data in unflagged production", () => {
    expect(countUnreadNotifications(DEMO_ADMIN_NOTIFICATIONS)).toBeGreaterThan(
      0,
    );

    const prevNodeEnv = process.env.NODE_ENV;
    const prevAllow = process.env.OKMART_ALLOW_DEMO_CATALOG;

    try {
      (process.env as Record<string, string | undefined>).NODE_ENV =
        "production";
      delete (process.env as Record<string, string | undefined>)
        .OKMART_ALLOW_DEMO_CATALOG;

      const prodData = getAdminAdapterData();
      expect(prodData.isDemoMode).toBe(false);
      expect(prodData.notifications).toEqual([]);
      expect(prodData.snapshots.today.revenuePaise).toBe(0);

      (
        process.env as Record<string, string | undefined>
      ).OKMART_ALLOW_DEMO_CATALOG = "true";
      const demoAllowed = getAdminAdapterData();
      expect(demoAllowed.isDemoMode).toBe(true);
      expect(demoAllowed.snapshots.today.revenuePaise).toBeGreaterThan(0);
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
