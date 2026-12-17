"use client";

import * as React from "react";
import type { ThemeConfigInput } from "@okmart/ui";
import { hasAdminPermission } from "@/lib/admin/helpers";
import type { AdminModuleFlags, AdminNavItemId } from "@/lib/admin/types";
import { ADMIN_NAV_ITEMS } from "@/lib/data/demo-admin";
import {
  canRemoveOrDemoteStaff,
  canToggleFeatureModule,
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
} from "@/lib/admin-config/helpers";
import type {
  AdminAuditLogRecord,
  AdminBannerRecord,
  AdminConfigSnapshot,
  AdminCouponRecord,
  AdminDeliverySlotRecord,
  AdminDeliveryZoneRecord,
  AdminExpenseRecord,
  AdminFeatureModuleMeta,
  AdminHomepageSectionConfig,
  AdminPurchaseEntryRecord,
  AdminStaffMemberRecord,
  AdminStoreSettings,
  AdminSupplierRecord,
} from "@/lib/admin-config/types";
import { useAdminOps } from "@/components/ops/admin-ops-provider";
import { useAdminState } from "@/components/shell/admin-state-provider";

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AdminConfigContextValue {
  configSnapshot: AdminConfigSnapshot;
  saveStoreSettings: (next: AdminStoreSettings) => ActionResult;
  updateThemeDraft: (
    target: "storefront" | "admin",
    draft: ThemeConfigInput,
  ) => ActionResult;
  publishThemeDraft: (
    target: "storefront" | "admin",
    label?: string,
  ) => ActionResult;
  resetThemeDraft: (target: "storefront" | "admin") => ActionResult;
  rollbackThemeVersion: (versionId: string) => ActionResult;
  moveHomepageSection: (
    sectionId: string,
    direction: "up" | "down",
  ) => ActionResult;
  dropHomepageSection: (draggedId: string, targetId: string) => ActionResult;
  saveHomepageSection: (section: AdminHomepageSectionConfig) => ActionResult;
  publishHomepageDraft: (label?: string) => ActionResult;
  rollbackHomepageVersion: (versionId: string) => ActionResult;
  saveBanner: (banner: AdminBannerRecord) => ActionResult;
  archiveBanner: (bannerId: string) => ActionResult;
  saveCoupon: (coupon: AdminCouponRecord) => ActionResult;
  toggleCouponEnabled: (couponId: string) => ActionResult;
  toggleDailyDealActive: (dealId: string) => ActionResult;
  saveDeliveryZone: (zone: AdminDeliveryZoneRecord) => ActionResult;
  saveDeliverySlot: (slot: AdminDeliverySlotRecord) => ActionResult;
  saveSupplier: (supplier: AdminSupplierRecord) => ActionResult;
  recordPurchase: (
    entry: Omit<AdminPurchaseEntryRecord, "id" | "stockInwarded">,
    alsoInwardStock: boolean,
  ) => ActionResult;
  saveExpense: (expense: AdminExpenseRecord) => ActionResult;
  toggleFeatureModule: (
    key: AdminFeatureModuleMeta["key"],
    nextEnabled: boolean,
  ) => ActionResult;
  saveStaffMember: (member: AdminStaffMemberRecord) => ActionResult;
  removeStaffMember: (memberId: string) => ActionResult;
  revokeAdminSession: (sessionId: string) => ActionResult;
  requestBackupRestorePreview: (backupId: string) => ActionResult;
}

const AdminConfigContext = React.createContext<AdminConfigContextValue | null>(
  null,
);

interface AdminConfigProviderProps {
  initialConfigSnapshot: AdminConfigSnapshot;
  defaultStorefrontTheme: ThemeConfigInput;
  defaultAdminTheme: ThemeConfigInput;
  children: React.ReactNode;
}

export function AdminConfigProvider({
  initialConfigSnapshot,
  defaultStorefrontTheme,
  defaultAdminTheme,
  children,
}: AdminConfigProviderProps) {
  const {
    isDemoMode,
    isAuthenticated,
    roleId,
    roles,
    modules,
    setModuleEnabled,
    setOperatingStatus,
  } = useAdminState();
  const { mutateInventory } = useAdminOps();
  const [configSnapshot, setConfigSnapshot] =
    React.useState<AdminConfigSnapshot>(initialConfigSnapshot);

  const currentRole = roles.find((r) => r.id === roleId) ?? roles[0];

  const guardAction = React.useCallback(
    (itemId: AdminNavItemId): ActionResult | null => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return {
          ok: false,
          error: "Admin is offline. Configuration updates cannot run offline.",
        };
      }
      if (!isDemoMode) {
        return {
          ok: false,
          error: "Disabled in unconfigured production build.",
        };
      }
      if (!isAuthenticated || !currentRole) {
        return { ok: false, error: "Admin sign-in is required." };
      }
      const nav = ADMIN_NAV_ITEMS.find((n) => n.id === itemId);
      if (!nav) return { ok: false, error: "Unknown module." };
      if (nav.moduleKey && !modules[nav.moduleKey]) {
        return { ok: false, error: "Feature module is disabled." };
      }
      if (
        !hasAdminPermission({
          roleId,
          roles,
          customPermissions: currentRole.permissions,
          required: nav.requiredPermission,
        })
      ) {
        return {
          ok: false,
          error: "Current role view does not permit this configuration action.",
        };
      }
      return null;
    },
    [isDemoMode, isAuthenticated, currentRole, modules, roleId, roles],
  );

  const makeAuditLog = React.useCallback(
    (
      action: string,
      target: string,
      severity: AdminAuditLogRecord["severity"] = "info",
    ): AdminAuditLogRecord => ({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
      actor: currentRole?.name.en ?? "Admin",
      action,
      target,
      severity,
    }),
    [currentRole],
  );

  const saveStoreSettings = React.useCallback(
    (next: AdminStoreSettings): ActionResult => {
      const blocked = guardAction("settings");
      if (blocked) return blocked;
      const check = validateStoreSettings(next);
      if (!check.valid) return { ok: false, error: check.reason };
      setOperatingStatus(next.operatingStatus);
      setConfigSnapshot((prev) => ({
        ...prev,
        storeSettings: next,
        auditLogs: [
          makeAuditLog("Updated store settings preview", next.merchantName),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, makeAuditLog, setOperatingStatus],
  );

  const updateThemeDraft = React.useCallback(
    (target: "storefront" | "admin", draft: ThemeConfigInput): ActionResult => {
      const blocked = guardAction("branding");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        storefrontThemeDraft:
          target === "storefront" ? draft : prev.storefrontThemeDraft,
        adminThemeDraft: target === "admin" ? draft : prev.adminThemeDraft,
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const publishThemeDraft = React.useCallback(
    (target: "storefront" | "admin", label?: string): ActionResult => {
      const blocked = guardAction("branding");
      if (blocked) return blocked;
      const draft =
        target === "storefront"
          ? configSnapshot.storefrontThemeDraft
          : configSnapshot.adminThemeDraft;
      const check = validateBrandingPublish(draft);
      if (!check.valid) return { ok: false, error: check.reason };

      const versionLabel =
        label?.trim() ||
        `${target} v${configSnapshot.themeHistory.length + 1}.0`;
      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");

      setConfigSnapshot((prev) => ({
        ...prev,
        storefrontThemePublished:
          target === "storefront" ? draft : prev.storefrontThemePublished,
        adminThemePublished:
          target === "admin" ? draft : prev.adminThemePublished,
        themeHistory: [
          {
            id: `thm-${Date.now()}`,
            versionLabel,
            publishedAt: timestamp,
            target,
            config: draft,
          },
          ...prev.themeHistory,
        ],
        auditLogs: [
          makeAuditLog("Published theme draft (demo)", versionLabel),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [
      guardAction,
      configSnapshot.storefrontThemeDraft,
      configSnapshot.adminThemeDraft,
      configSnapshot.themeHistory.length,
      makeAuditLog,
    ],
  );

  const resetThemeDraft = React.useCallback(
    (target: "storefront" | "admin"): ActionResult => {
      const blocked = guardAction("branding");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        storefrontThemeDraft:
          target === "storefront"
            ? defaultStorefrontTheme
            : prev.storefrontThemeDraft,
        adminThemeDraft:
          target === "admin" ? defaultAdminTheme : prev.adminThemeDraft,
      }));
      return { ok: true };
    },
    [guardAction, defaultStorefrontTheme, defaultAdminTheme],
  );

  const rollbackThemeVersion = React.useCallback(
    (versionId: string): ActionResult => {
      const blocked = guardAction("branding");
      if (blocked) return blocked;
      const ver = configSnapshot.themeHistory.find((v) => v.id === versionId);
      if (!ver) return { ok: false, error: "Theme version not found." };
      setConfigSnapshot((prev) => ({
        ...prev,
        storefrontThemeDraft:
          ver.target === "storefront" ? ver.config : prev.storefrontThemeDraft,
        storefrontThemePublished:
          ver.target === "storefront"
            ? ver.config
            : prev.storefrontThemePublished,
        adminThemeDraft:
          ver.target === "admin" ? ver.config : prev.adminThemeDraft,
        adminThemePublished:
          ver.target === "admin" ? ver.config : prev.adminThemePublished,
        auditLogs: [
          makeAuditLog("Rolled back theme draft", ver.versionLabel),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.themeHistory, makeAuditLog],
  );

  const moveHomepageSection = React.useCallback(
    (sectionId: string, direction: "up" | "down"): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        homepageDraft: reorderHomepageSections(
          prev.homepageDraft,
          sectionId,
          direction,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const dropHomepageSection = React.useCallback(
    (draggedId: string, targetId: string): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        homepageDraft: reorderHomepageSectionsByDrop(
          prev.homepageDraft,
          draggedId,
          targetId,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const saveHomepageSection = React.useCallback(
    (section: AdminHomepageSectionConfig): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      const check = validateHomepageSectionConfig(section);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => ({
        ...prev,
        homepageDraft: prev.homepageDraft.map((s) =>
          s.id === section.id ? section : s,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const publishHomepageDraft = React.useCallback(
    (label?: string): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      const timestamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      const versionLabel =
        label?.trim() || `v${configSnapshot.homepageHistory.length + 1}.0`;
      setConfigSnapshot((prev) => ({
        ...prev,
        homepagePublished: prev.homepageDraft,
        homepageHistory: [
          {
            id: `hp-${Date.now()}`,
            versionLabel,
            publishedAt: timestamp,
            sections: prev.homepageDraft,
          },
          ...prev.homepageHistory,
        ],
        auditLogs: [
          makeAuditLog("Published homepage layout (demo)", versionLabel),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.homepageHistory.length, makeAuditLog],
  );

  const rollbackHomepageVersion = React.useCallback(
    (versionId: string): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      const ver = configSnapshot.homepageHistory.find(
        (v) => v.id === versionId,
      );
      if (!ver || ver.sections.length === 0) {
        return { ok: false, error: "No section snapshot stored for version." };
      }
      setConfigSnapshot((prev) => ({
        ...prev,
        homepageDraft: ver.sections,
        homepagePublished: ver.sections,
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.homepageHistory],
  );

  const saveBanner = React.useCallback(
    (banner: AdminBannerRecord): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      const check = validateBannerAsset(banner);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => {
        const exists = prev.banners.some((b) => b.id === banner.id);
        return {
          ...prev,
          banners: exists
            ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
            : [...prev.banners, banner],
        };
      });
      return { ok: true };
    },
    [guardAction],
  );

  const archiveBanner = React.useCallback(
    (bannerId: string): ActionResult => {
      const blocked = guardAction("homepage");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        banners: prev.banners.map((b) =>
          b.id === bannerId ? { ...b, visible: false, archived: true } : b,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const saveCoupon = React.useCallback(
    (coupon: AdminCouponRecord): ActionResult => {
      const blocked = guardAction("coupons");
      if (blocked) return blocked;
      const normalized = { ...coupon, code: coupon.code.trim().toUpperCase() };
      const check = validateCouponConfig(normalized);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => {
        const exists = prev.coupons.some((c) => c.id === normalized.id);
        return {
          ...prev,
          coupons: exists
            ? prev.coupons.map((c) => (c.id === normalized.id ? normalized : c))
            : [normalized, ...prev.coupons],
        };
      });
      return { ok: true };
    },
    [guardAction],
  );

  const toggleCouponEnabled = React.useCallback(
    (couponId: string): ActionResult => {
      const blocked = guardAction("coupons");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        coupons: prev.coupons.map((c) =>
          c.id === couponId ? { ...c, enabled: !c.enabled } : c,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const toggleDailyDealActive = React.useCallback(
    (dealId: string): ActionResult => {
      const blocked = guardAction("coupons");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        dailyDeals: prev.dailyDeals.map((d) =>
          d.id === dealId ? { ...d, active: !d.active } : d,
        ),
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const saveDeliveryZone = React.useCallback(
    (zone: AdminDeliveryZoneRecord): ActionResult => {
      const blocked = guardAction("delivery");
      if (blocked) return blocked;
      const check = validateDeliveryZone(zone);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => {
        const exists = prev.deliveryZones.some((z) => z.id === zone.id);
        return {
          ...prev,
          deliveryZones: exists
            ? prev.deliveryZones.map((z) => (z.id === zone.id ? zone : z))
            : [...prev.deliveryZones, zone],
        };
      });
      return { ok: true };
    },
    [guardAction],
  );

  const saveDeliverySlot = React.useCallback(
    (slot: AdminDeliverySlotRecord): ActionResult => {
      const blocked = guardAction("delivery");
      if (blocked) return blocked;
      const check = validateDeliverySlot(slot, configSnapshot.deliverySlots);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => {
        const exists = prev.deliverySlots.some((s) => s.id === slot.id);
        return {
          ...prev,
          deliverySlots: exists
            ? prev.deliverySlots.map((s) => (s.id === slot.id ? slot : s))
            : [...prev.deliverySlots, slot],
        };
      });
      return { ok: true };
    },
    [guardAction, configSnapshot.deliverySlots],
  );

  const saveSupplier = React.useCallback(
    (supplier: AdminSupplierRecord): ActionResult => {
      const blocked = guardAction("suppliers");
      if (blocked) return blocked;
      if (!supplier.name.trim()) {
        return { ok: false, error: "Supplier name is required." };
      }
      setConfigSnapshot((prev) => {
        const exists = prev.suppliers.some((s) => s.id === supplier.id);
        return {
          ...prev,
          suppliers: exists
            ? prev.suppliers.map((s) => (s.id === supplier.id ? supplier : s))
            : [supplier, ...prev.suppliers],
        };
      });
      return { ok: true };
    },
    [guardAction],
  );

  const recordPurchase = React.useCallback(
    (
      entry: Omit<AdminPurchaseEntryRecord, "id" | "stockInwarded">,
      alsoInwardStock: boolean,
    ): ActionResult => {
      const blocked = guardAction("suppliers");
      if (blocked) return blocked;

      if (
        !entry.invoiceRef.trim() ||
        entry.quantity <= 0 ||
        entry.unitCostPaise <= 0
      ) {
        return {
          ok: false,
          error:
            "Invoice reference, positive quantity, and positive unit cost are required.",
        };
      }

      if (
        alsoInwardStock &&
        isDuplicatePurchaseInward(
          configSnapshot.purchases,
          entry.invoiceRef,
          entry.variantId,
        )
      ) {
        return {
          ok: false,
          error: `Invoice "${entry.invoiceRef}" has already been inwarded for this variant.`,
        };
      }

      let inwardSucceeded = false;
      if (alsoInwardStock) {
        const invRes = mutateInventory({
          productId: entry.productId,
          variantId: entry.variantId,
          kind: "inward",
          quantityDelta: entry.quantity,
          reason: `Purchase entry ${entry.invoiceRef} (${entry.supplierName})`,
          batchNumber: entry.batchNumber,
          expiryDate: entry.expiryDate,
        });
        if (!invRes.ok) return invRes;
        inwardSucceeded = true;
      }

      const fullRecord: AdminPurchaseEntryRecord = {
        ...entry,
        id: `pur-${Date.now()}`,
        stockInwarded: inwardSucceeded,
      };

      setConfigSnapshot((prev) => ({
        ...prev,
        purchases: [fullRecord, ...prev.purchases],
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.purchases, mutateInventory],
  );

  const saveExpense = React.useCallback(
    (expense: AdminExpenseRecord): ActionResult => {
      const blocked = guardAction("expenses");
      if (blocked) return blocked;
      const check = validateExpenseEntry(expense);
      if (!check.valid) return { ok: false, error: check.reason };
      setConfigSnapshot((prev) => ({
        ...prev,
        expenses: [expense, ...prev.expenses],
      }));
      return { ok: true };
    },
    [guardAction],
  );

  const toggleFeatureModule = React.useCallback(
    (
      key: AdminFeatureModuleMeta["key"],
      nextEnabled: boolean,
    ): ActionResult => {
      const blocked = guardAction("modules");
      if (blocked) return blocked;

      const meta = configSnapshot.featureModulesMeta.find((m) => m.key === key);
      if (!meta) return { ok: false, error: "Module not found." };

      const check = canToggleFeatureModule(
        meta,
        nextEnabled,
        configSnapshot.featureModulesMeta,
        modules,
      );
      if (!check.allowed) return { ok: false, error: check.reason };

      setModuleEnabled(key as keyof AdminModuleFlags, nextEnabled);
      setConfigSnapshot((prev) => ({
        ...prev,
        featureModulesMeta: prev.featureModulesMeta.map((m) =>
          m.key === key
            ? {
                ...m,
                enabled: nextEnabled,
                lastUpdated: new Date().toISOString().slice(0, 10),
              }
            : m,
        ),
        auditLogs: [
          makeAuditLog(
            `${nextEnabled ? "Enabled" : "Disabled"} module "${meta.label}"`,
            String(key),
            "warning",
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [
      guardAction,
      configSnapshot.featureModulesMeta,
      modules,
      setModuleEnabled,
      makeAuditLog,
    ],
  );

  const saveStaffMember = React.useCallback(
    (member: AdminStaffMemberRecord): ActionResult => {
      const blocked = guardAction("staff");
      if (blocked) return blocked;
      if (!member.name.trim()) {
        return { ok: false, error: "Staff name is required." };
      }

      const existing = configSnapshot.staffMembers.find(
        (s) => s.id === member.id,
      );
      if (existing) {
        const ownerCheck = canRemoveOrDemoteStaff(
          configSnapshot.staffMembers,
          member.id,
          member.roleId,
          member.status,
        );
        if (!ownerCheck.allowed) return { ok: false, error: ownerCheck.reason };
      }

      setConfigSnapshot((prev) => ({
        ...prev,
        staffMembers: existing
          ? prev.staffMembers.map((s) => (s.id === member.id ? member : s))
          : [member, ...prev.staffMembers],
        auditLogs: [
          makeAuditLog(
            existing ? "Updated staff role/status" : "Prepared staff invite",
            member.name,
            "high_risk",
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.staffMembers, makeAuditLog],
  );

  const removeStaffMember = React.useCallback(
    (memberId: string): ActionResult => {
      const blocked = guardAction("staff");
      if (blocked) return blocked;
      const check = canRemoveOrDemoteStaff(
        configSnapshot.staffMembers,
        memberId,
      );
      if (!check.allowed) return { ok: false, error: check.reason };
      const target = configSnapshot.staffMembers.find((s) => s.id === memberId);
      setConfigSnapshot((prev) => ({
        ...prev,
        staffMembers: prev.staffMembers.filter((s) => s.id !== memberId),
        auditLogs: [
          makeAuditLog(
            "Removed staff entry (demo)",
            target?.name ?? memberId,
            "high_risk",
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, configSnapshot.staffMembers, makeAuditLog],
  );

  const revokeAdminSession = React.useCallback(
    (sessionId: string): ActionResult => {
      const blocked = guardAction("security");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        adminSessions: prev.adminSessions.filter((s) => s.id !== sessionId),
        auditLogs: [
          makeAuditLog("Revoked demo admin session", sessionId, "high_risk"),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, makeAuditLog],
  );

  const requestBackupRestorePreview = React.useCallback(
    (backupId: string): ActionResult => {
      const blocked = guardAction("security");
      if (blocked) return blocked;
      setConfigSnapshot((prev) => ({
        ...prev,
        auditLogs: [
          makeAuditLog(
            "Logged non-destructive backup restore preview request",
            backupId,
            "high_risk",
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [guardAction, makeAuditLog],
  );

  const value = React.useMemo<AdminConfigContextValue>(
    () => ({
      configSnapshot,
      saveStoreSettings,
      updateThemeDraft,
      publishThemeDraft,
      resetThemeDraft,
      rollbackThemeVersion,
      moveHomepageSection,
      dropHomepageSection,
      saveHomepageSection,
      publishHomepageDraft,
      rollbackHomepageVersion,
      saveBanner,
      archiveBanner,
      saveCoupon,
      toggleCouponEnabled,
      toggleDailyDealActive,
      saveDeliveryZone,
      saveDeliverySlot,
      saveSupplier,
      recordPurchase,
      saveExpense,
      toggleFeatureModule,
      saveStaffMember,
      removeStaffMember,
      revokeAdminSession,
      requestBackupRestorePreview,
    }),
    [
      configSnapshot,
      saveStoreSettings,
      updateThemeDraft,
      publishThemeDraft,
      resetThemeDraft,
      rollbackThemeVersion,
      moveHomepageSection,
      dropHomepageSection,
      saveHomepageSection,
      publishHomepageDraft,
      rollbackHomepageVersion,
      saveBanner,
      archiveBanner,
      saveCoupon,
      toggleCouponEnabled,
      toggleDailyDealActive,
      saveDeliveryZone,
      saveDeliverySlot,
      saveSupplier,
      recordPurchase,
      saveExpense,
      toggleFeatureModule,
      saveStaffMember,
      removeStaffMember,
      revokeAdminSession,
      requestBackupRestorePreview,
    ],
  );

  return (
    <AdminConfigContext.Provider value={value}>
      {children}
    </AdminConfigContext.Provider>
  );
}

export function useAdminConfig(): AdminConfigContextValue {
  const ctx = React.useContext(AdminConfigContext);
  if (!ctx) {
    throw new Error("useAdminConfig must be used inside AdminConfigProvider");
  }
  return ctx;
}
