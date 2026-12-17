import type {
  AdminLocale,
  AdminModuleFlags,
  AdminNavItem,
  AdminNotificationItem,
  AdminPermission,
  AdminRoleDefinition,
  AdminRoleId,
  DashboardWidgetConfig,
  DashboardWidgetId,
  LocalizedAdminText,
} from "./types";

const INR_WHOLE = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INR_DECIMAL = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatAdminInrFromPaise(paise: number): string {
  if (!Number.isInteger(paise) || paise < 0) return "₹0";
  const rupees = paise / 100;
  return paise % 100 === 0
    ? INR_WHOLE.format(rupees)
    : INR_DECIMAL.format(rupees);
}

export function getAdminLocalizedText(
  text: LocalizedAdminText,
  locale: AdminLocale,
): string {
  return locale === "hi" && text.hi.trim().length > 0 ? text.hi : text.en;
}

export function hasAdminPermission(params: {
  roleId: AdminRoleId;
  roles: AdminRoleDefinition[];
  customPermissions?: AdminPermission[];
  required: AdminPermission;
}): boolean {
  if (params.roleId === "owner") return true;
  if (params.roleId === "custom") {
    return (params.customPermissions ?? []).includes(params.required);
  }
  const role = params.roles.find((r) => r.id === params.roleId);
  return role ? role.permissions.includes(params.required) : false;
}

export function filterVisibleAdminNav(params: {
  items: AdminNavItem[];
  roleId: AdminRoleId;
  roles: AdminRoleDefinition[];
  customPermissions?: AdminPermission[];
  modules: AdminModuleFlags;
}): AdminNavItem[] {
  return params.items.filter((item) => {
    if (item.moduleKey && !params.modules[item.moduleKey]) {
      return false;
    }
    return hasAdminPermission({
      roleId: params.roleId,
      roles: params.roles,
      customPermissions: params.customPermissions,
      required: item.requiredPermission,
    });
  });
}

export function filterAdminNavSearch(
  items: AdminNavItem[],
  query: string,
  labels: Record<string, string>,
): AdminNavItem[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];
  return items
    .filter((item) =>
      (labels[item.id] ?? item.id).toLowerCase().includes(clean),
    )
    .slice(0, 6);
}

export function sortAndFilterWidgets(
  widgets: DashboardWidgetConfig[],
): DashboardWidgetConfig[] {
  return [...widgets].sort((a, b) => a.order - b.order);
}

export function toggleWidgetVisibility(
  widgets: DashboardWidgetConfig[],
  id: DashboardWidgetId,
): DashboardWidgetConfig[] {
  return widgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w));
}

export function moveWidgetOrder(
  widgets: DashboardWidgetConfig[],
  id: DashboardWidgetId,
  direction: "up" | "down",
): DashboardWidgetConfig[] {
  const sorted = sortAndFilterWidgets(widgets);
  const idx = sorted.findIndex((w) => w.id === id);
  if (idx < 0) return sorted;
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return sorted;
  const copy = [...sorted];
  const current = copy[idx];
  const target = copy[swapIdx];
  if (!current || !target) return sorted;
  copy[idx] = { ...target, order: idx + 1 };
  copy[swapIdx] = { ...current, order: swapIdx + 1 };
  return copy;
}

export function countUnreadNotifications(
  items: AdminNotificationItem[],
): number {
  return items.filter((n) => n.unread).length;
}
