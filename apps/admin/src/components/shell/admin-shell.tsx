"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Badge,
  BarChart3,
  Bell,
  Boxes,
  Button,
  Calendar,
  CreditCard,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ExternalLink,
  FileText,
  Globe,
  Input,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  PackageOpen,
  Palette,
  Receipt,
  Search,
  Settings,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  ThemeToggle,
  Truck,
  User,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  Webhook,
  cn,
  type LucideIcon,
} from "@okmart/ui";
import {
  countUnreadNotifications,
  filterAdminNavSearch,
  filterVisibleAdminNav,
  getAdminLocalizedText,
} from "@/lib/admin/helpers";
import type {
  AdminNavItem,
  AdminNavItemId,
  AdminNavSectionId,
  AdminRoleId,
  StoreOperatingStatus,
} from "@/lib/admin/types";
import { ADMIN_NAV_ITEMS } from "@/lib/data/demo-admin";
import { getAdminDictionary } from "@/lib/i18n/dictionary";
import { AdminPwaManager } from "./admin-pwa-manager";
import { useAdminState } from "./admin-state-provider";

const NAV_ICONS: Record<AdminNavItemId, LucideIcon> = {
  dashboard: LayoutGrid,
  orders: ShoppingBag,
  products: PackageOpen,
  categories: Layers,
  brands: Tag,
  inventory: Boxes,
  customers: Users,
  payments: CreditCard,
  khata: Wallet,
  delivery: Truck,
  coupons: Sparkles,
  homepage: FileText,
  suppliers: Calendar,
  expenses: Receipt,
  reports: BarChart3,
  branding: Palette,
  settings: Settings,
  modules: Layers,
  staff: ShieldCheck,
  security: ShieldCheck,
  integrations: Webhook,
};

const SECTIONS: AdminNavSectionId[] = [
  "operations",
  "catalog",
  "finance",
  "store",
  "system",
];

function SidebarContent({
  visibleItems,
  pathname,
  onNavigate,
}: {
  visibleItems: AdminNavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const { hydrated, locale } = useAdminState();
  const dict = getAdminDictionary(hydrated ? locale : "en");

  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className="space-y-2">
        {SECTIONS.map((sec) => {
          const sectionItems = visibleItems.filter((i) => i.section === sec);
          if (sectionItems.length === 0) return null;
          return (
            <div key={sec} className="space-y-1">
              <p className="px-3 pt-2 text-[11px] font-semibold tracking-wider text-[var(--okmart-muted-fg)] uppercase">
                {dict.sections[sec]}
              </p>
              <ul className="space-y-0.5">
                {sectionItems.map((item) => {
                  const IconComp = NAV_ICONS[item.id];
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-2.5 rounded-[var(--okmart-radius-sm)] px-3 text-xs font-medium transition-colors",
                          active
                            ? "bg-[var(--okmart-accent)] font-bold text-[var(--okmart-accent-fg)]"
                            : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                        )}
                      >
                        <IconComp
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{dict.nav[item.id]}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface AdminShellProps {
  pageTitle?: string;
  pageSubtitle?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  pageTitle,
  pageSubtitle,
  headerActions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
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
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    soundEnabled,
    setSoundEnabled,
  } = useAdminState();

  const activeLocale = hydrated ? locale : "en";
  const dict = getAdminDictionary(activeLocale);

  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [unreadOnly, setUnreadOnly] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [pendingStatus, setPendingStatus] =
    React.useState<StoreOperatingStatus | null>(null);

  const visibleItems = React.useMemo(
    () =>
      filterVisibleAdminNav({
        items: ADMIN_NAV_ITEMS,
        roleId,
        roles,
        modules,
      }),
    [roleId, roles, modules],
  );

  const searchResults = React.useMemo(
    () => filterAdminNavSearch(visibleItems, searchQuery, dict.nav),
    [visibleItems, searchQuery, dict.nav],
  );

  const unreadCount = countUnreadNotifications(notifications);
  const shownNotifications = unreadOnly
    ? notifications.filter((n) => n.unread)
    : notifications;

  const currentNav = ADMIN_NAV_ITEMS.find((i) =>
    i.href === "/" ? pathname === "/" : pathname.startsWith(i.href),
  );
  const currentRole = roles.find((r) => r.id === roleId);

  return (
    <div className="min-h-screen bg-[var(--okmart-bg)] text-[var(--okmart-fg)]">
      {/* Fixed Desktop Sidebar */}
      <aside
        aria-label={dict.brandSubtitle}
        className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--okmart-border)] bg-[var(--okmart-surface)] lg:flex"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--okmart-border)] px-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold text-[var(--okmart-fg)]">
                {config.merchantName}
              </span>
              <span className="block text-[11px] font-medium text-[var(--okmart-muted-fg)]">
                {dict.brandSubtitle}
              </span>
            </div>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarContent visibleItems={visibleItems} pathname={pathname} />
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 border-b border-[var(--okmart-border)] bg-[var(--okmart-surface)]">
          <div className="flex h-16 items-center justify-between gap-1.5 px-2 sm:gap-2 sm:px-6">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                aria-label={dict.openMobileMenu}
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <Link
                href="/"
                aria-label={`${config.merchantName} ${dict.brandSubtitle}`}
                className="hidden min-w-0 shrink items-center gap-2 font-bold min-[360px]:flex lg:hidden"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]">
                  <Store className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="hidden truncate text-sm font-bold sm:inline">
                  {config.merchantName}
                </span>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {dict.brandSubtitle}
                </Badge>
              </Link>

              {/* Global Admin Module Search */}
              <div className="relative hidden md:block md:w-72 lg:w-80">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--okmart-muted-fg)]"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  aria-label={dict.searchPlaceholder}
                  placeholder={dict.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 pl-9 text-xs"
                />
                {searchQuery.trim().length > 0 ? (
                  <div className="absolute left-0 right-0 top-11 z-40 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-1.5 shadow-[var(--okmart-shadow-md)]">
                    {searchResults.length === 0 ? (
                      <p className="px-2.5 py-2 text-xs text-[var(--okmart-muted-fg)]">
                        {dict.searchEmpty}
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        {searchResults.map((res) => (
                          <li key={res.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery("");
                                router.push(res.href);
                              }}
                              className="flex min-h-10 w-full cursor-pointer items-center justify-between rounded-[var(--okmart-radius-sm)] px-2.5 text-left text-xs font-medium hover:bg-[var(--okmart-muted)]"
                            >
                              <span>{dict.nav[res.id]}</span>
                              <span className="text-[11px] text-[var(--okmart-muted-fg)]">
                                {res.href}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              {/* Store Operating Status Control */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`${dict.statusHeading}: ${dict.operatingStatuses[operatingStatus]}`}
                    className="min-h-11 text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 rounded-full",
                        operatingStatus === "open"
                          ? "bg-[var(--okmart-primary)]"
                          : operatingStatus === "busy"
                            ? "bg-[var(--okmart-warning)]"
                            : "bg-[var(--okmart-error)]",
                      )}
                    />
                    <span className="hidden sm:inline">
                      {dict.operatingStatuses[operatingStatus]}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{dict.statusHeading}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {(["open", "busy", "closed", "maintenance"] as const).map(
                    (st) => (
                      <DropdownMenuItem
                        key={st}
                        disabled={!isDemoMode || st === operatingStatus}
                        onSelect={() => setPendingStatus(st)}
                      >
                        {dict.operatingStatuses[st]}
                      </DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Notification Center Button */}
              <button
                type="button"
                aria-label={`${dict.notificationsTitle} (${unreadCount})`}
                onClick={() => setNotifOpen(true)}
                className="relative inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2 text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="ml-1 rounded-full bg-[var(--okmart-primary)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--okmart-primary-fg)] tabular-nums">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {/* Language Toggle */}
              <button
                type="button"
                onClick={() => setLocale(activeLocale === "en" ? "hi" : "en")}
                aria-label={
                  activeLocale === "en"
                    ? "Switch admin language to Hindi"
                    : "Switch admin language to English"
                }
                className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2 text-xs font-semibold hover:bg-[var(--okmart-muted)] sm:px-2.5"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">
                  {activeLocale === "en" ? "EN" : "हिं"}
                </span>
              </button>

              {/* Independent Admin ThemeToggle */}
              <ThemeToggle
                variant="compact"
                className="[&_span]:hidden xl:[&_span]:inline"
              />

              {/* Profile & Role Switcher Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={dict.profileRolePrefix}
                    className="min-h-11 gap-1.5 text-xs"
                  >
                    <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline">
                      {currentRole
                        ? getAdminLocalizedText(currentRole.name, activeLocale)
                        : "Admin"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>
                    {dict.roleSwitcherLabel}
                  </DropdownMenuLabel>
                  {roles.map((r) => (
                    <DropdownMenuItem
                      key={r.id}
                      onSelect={() => setRoleId(r.id as AdminRoleId)}
                    >
                      <span className="flex w-full items-center justify-between">
                        <span>
                          {getAdminLocalizedText(r.name, activeLocale)}
                        </span>
                        {roleId === r.id ? (
                          <Badge variant="default" className="text-[10px]">
                            Active
                          </Badge>
                        ) : null}
                      </span>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a
                      href={config.storefrontPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink
                        className="mr-2 h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      {dict.storefrontPreview}
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/login">{dict.signInFoundationLabel}</Link>
                  </DropdownMenuItem>
                  {isAuthenticated ? (
                    <DropdownMenuItem onSelect={() => setAuthenticated(false)}>
                      <LogOut className="mr-2 h-3.5 w-3.5" aria-hidden="true" />
                      {dict.signOutLabel}
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6">
          {/* Breadcrumbs + Page Title */}
          <div className="space-y-2 border-b border-[var(--okmart-border)] pb-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--okmart-muted-fg)]"
            >
              <Link href="/" className="hover:text-[var(--okmart-fg)]">
                {config.merchantName} {dict.brandSubtitle}
              </Link>
              {currentNav && currentNav.href !== "/" ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-[var(--okmart-fg)]">
                    {dict.nav[currentNav.id]}
                  </span>
                </>
              ) : null}
            </nav>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <h1 className="text-xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-2xl">
                  {pageTitle ??
                    (currentNav ? dict.nav[currentNav.id] : dict.nav.dashboard)}
                </h1>
                {pageSubtitle ? (
                  <p className="text-xs text-[var(--okmart-muted-fg)] sm:text-sm">
                    {pageSubtitle}
                  </p>
                ) : null}
              </div>
              {headerActions ? (
                <div className="flex flex-wrap items-center gap-2">
                  {headerActions}
                </div>
              ) : null}
            </div>
          </div>

          <AdminPwaManager locale={activeLocale} />
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b border-[var(--okmart-border)] p-4 text-left">
            <SheetTitle>
              {config.merchantName} · {dict.brandSubtitle}
            </SheetTitle>
            <SheetDescription>{dict.posExclusionNote}</SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto pb-8">
            <SidebarContent
              visibleItems={visibleItems}
              pathname={pathname}
              onNavigate={() => setMobileNavOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Notification Center Drawer */}
      <Sheet open={notifOpen} onOpenChange={setNotifOpen}>
        <SheetContent side="right" className="w-full max-w-md space-y-4">
          <SheetHeader>
            <SheetTitle>{dict.notificationsTitle}</SheetTitle>
            <SheetDescription>{dict.soundBrowserNote}</SheetDescription>
          </SheetHeader>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--okmart-border)] pb-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={unreadOnly}
                onClick={() => setUnreadOnly((v) => !v)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-full border px-3 font-medium",
                  unreadOnly
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)]",
                )}
              >
                {dict.notificationsUnreadOnly}
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                aria-pressed={soundEnabled}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[var(--okmart-border)] px-3 font-medium"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{dict.soundAlertsLabel}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="min-h-9 cursor-pointer font-semibold text-[var(--okmart-primary)] hover:underline"
            >
              {dict.notificationsMarkAllRead}
            </button>
          </div>

          {shownNotifications.length === 0 ? (
            <Alert variant="info">
              <AlertDescription>{dict.notificationsEmpty}</AlertDescription>
            </Alert>
          ) : (
            <ul className="space-y-2.5 overflow-y-auto pb-8">
              {shownNotifications.map((notif) => (
                <li
                  key={notif.id}
                  className={cn(
                    "space-y-1 rounded-[var(--okmart-radius)] border p-3 text-xs",
                    notif.unread
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)]/40"
                      : "border-[var(--okmart-border)] bg-[var(--okmart-bg)]",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={notif.href}
                      onClick={() => {
                        markNotificationRead(notif.id);
                        setNotifOpen(false);
                      }}
                      className="font-bold text-[var(--okmart-fg)] hover:underline"
                    >
                      {getAdminLocalizedText(notif.title, activeLocale)}
                    </Link>
                    {notif.unread ? (
                      <Badge variant="default" className="text-[10px]">
                        New
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-[var(--okmart-muted-fg)]">
                    {getAdminLocalizedText(notif.description, activeLocale)}
                  </p>
                  <p className="text-[11px] text-[var(--okmart-muted-fg)]">
                    {notif.timestampLabel}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SheetContent>
      </Sheet>

      {/* Store Operating Status Confirmation Dialog */}
      <Dialog
        open={pendingStatus !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStatus(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.statusConfirmTitle}</DialogTitle>
            <DialogDescription>{dict.statusConfirmDesc}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingStatus(null)}
              className="min-h-11"
            >
              {dict.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (pendingStatus) {
                  setOperatingStatus(pendingStatus);
                }
                setPendingStatus(null);
              }}
              className="min-h-11"
            >
              {dict.statusConfirmButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
