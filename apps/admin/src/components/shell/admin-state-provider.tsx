"use client";

import * as React from "react";
import { moveWidgetOrder, toggleWidgetVisibility } from "@/lib/admin/helpers";
import type {
  AdminLocale,
  AdminMerchantConfig,
  AdminModuleFlags,
  AdminNotificationItem,
  AdminRoleDefinition,
  AdminRoleId,
  DashboardWidgetConfig,
  DashboardWidgetId,
  StoreOperatingStatus,
} from "@/lib/admin/types";

const ADMIN_LANG_STORAGE_KEY = "okmart-admin-lang";
const ADMIN_LANG_EVENT = "okmart-admin-lang-change";

const emptySubscribe = () => () => {};

function subscribeAdminLocale(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(ADMIN_LANG_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(ADMIN_LANG_EVENT, handler);
  };
}

function getClientAdminLocale(): AdminLocale {
  try {
    const saved = window.localStorage.getItem(ADMIN_LANG_STORAGE_KEY);
    return saved === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

interface AdminStateContextValue {
  hydrated: boolean;
  locale: AdminLocale;
  setLocale: (lang: AdminLocale) => void;
  isDemoMode: boolean;
  config: AdminMerchantConfig;
  roles: AdminRoleDefinition[];
  roleId: AdminRoleId;
  setRoleId: (role: AdminRoleId) => void;
  isAuthenticated: boolean;
  setAuthenticated: (active: boolean) => void;
  operatingStatus: StoreOperatingStatus;
  setOperatingStatus: (status: StoreOperatingStatus) => void;
  modules: AdminModuleFlags;
  setModuleEnabled: (key: keyof AdminModuleFlags, enabled: boolean) => void;
  notifications: AdminNotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  widgets: DashboardWidgetConfig[];
  toggleWidget: (id: DashboardWidgetId) => void;
  moveWidget: (id: DashboardWidgetId, dir: "up" | "down") => void;
}

const AdminStateContext = React.createContext<AdminStateContextValue | null>(
  null,
);

interface AdminStateProviderProps {
  isDemoMode: boolean;
  config: AdminMerchantConfig;
  roles: AdminRoleDefinition[];
  initialNotifications: AdminNotificationItem[];
  children: React.ReactNode;
}

export function AdminStateProvider({
  isDemoMode,
  config,
  roles,
  initialNotifications,
  children,
}: AdminStateProviderProps) {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const rawLocale = React.useSyncExternalStore<AdminLocale>(
    subscribeAdminLocale,
    getClientAdminLocale,
    (): AdminLocale => "en",
  );
  const locale: AdminLocale = hydrated ? rawLocale : "en";
  const [roleId, setRoleId] = React.useState<AdminRoleId>("owner");
  const [isAuthenticated, setAuthenticated] = React.useState(isDemoMode);
  const [operatingStatus, setOperatingStatus] =
    React.useState<StoreOperatingStatus>(config.operatingStatus);
  const [modules, setModules] = React.useState<AdminModuleFlags>(
    config.modules,
  );
  const setModuleEnabled = React.useCallback(
    (key: keyof AdminModuleFlags, enabled: boolean) => {
      setModules((prev) => ({ ...prev, [key]: enabled }));
    },
    [],
  );
  const [notifications, setNotifications] =
    React.useState<AdminNotificationItem[]>(initialNotifications);
  const [soundEnabled, setSoundEnabled] = React.useState(false);
  const [widgets, setWidgets] = React.useState<DashboardWidgetConfig[]>(
    config.defaultWidgets,
  );

  const setLocale = React.useCallback((next: AdminLocale) => {
    try {
      window.localStorage.setItem(ADMIN_LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(ADMIN_LANG_EVENT));
    } catch {
      // Ignore storage write errors.
    }
  }, []);

  const markNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
  }, []);

  const markAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const toggleWidget = React.useCallback((id: DashboardWidgetId) => {
    setWidgets((prev) => toggleWidgetVisibility(prev, id));
  }, []);

  const moveWidget = React.useCallback(
    (id: DashboardWidgetId, dir: "up" | "down") => {
      setWidgets((prev) => moveWidgetOrder(prev, id, dir));
    },
    [],
  );

  const value: AdminStateContextValue = React.useMemo(
    () => ({
      hydrated,
      locale,
      setLocale,
      isDemoMode,
      config,
      roles,
      roleId,
      setRoleId,
      isAuthenticated,
      setAuthenticated,
      operatingStatus,
      setOperatingStatus,
      modules,
      setModuleEnabled,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      soundEnabled,
      setSoundEnabled,
      widgets,
      toggleWidget,
      moveWidget,
    }),
    [
      hydrated,
      locale,
      setLocale,
      isDemoMode,
      config,
      roles,
      roleId,
      isAuthenticated,
      operatingStatus,
      modules,
      setModuleEnabled,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      soundEnabled,
      widgets,
      toggleWidget,
      moveWidget,
    ],
  );

  return (
    <AdminStateContext.Provider value={value}>
      {children}
    </AdminStateContext.Provider>
  );
}

export function useAdminState(): AdminStateContextValue {
  const ctx = React.useContext(AdminStateContext);
  if (!ctx) {
    throw new Error("useAdminState must be used inside AdminStateProvider.");
  }
  return ctx;
}
