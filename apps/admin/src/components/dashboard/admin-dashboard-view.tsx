"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  BarChart3,
  Boxes,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  ErrorState,
  LayoutGrid,
  PackageOpen,
  ShoppingBag,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@okmart/ui";
import {
  formatAdminInrFromPaise,
  getAdminLocalizedText,
  hasAdminPermission,
  sortAndFilterWidgets,
} from "@/lib/admin/helpers";
import type {
  AdminDashboardSnapshot,
  AdminDateRange,
  AdminModuleFlags,
  AdminPermission,
  DashboardWidgetId,
} from "@/lib/admin/types";
import { getAdminDictionary } from "@/lib/i18n/dictionary";
import { useAdminState } from "@/components/shell/admin-state-provider";

const WIDGET_PERMISSION_MAP: Record<DashboardWidgetId, AdminPermission> = {
  today_revenue: "reports:view",
  total_orders: "orders:manage",
  pending_orders: "orders:manage",
  completed_orders: "orders:manage",
  aov: "reports:view",
  new_customers: "customers:manage",
  low_stock: "inventory:manage",
  out_of_stock: "inventory:manage",
  expiring_inventory: "inventory:manage",
  pending_payments: "payments:verify",
  khata_outstanding: "khata:manage",
  sales_trend: "reports:view",
  recent_orders: "orders:manage",
  top_products: "reports:view",
  inventory_alerts: "inventory:manage",
  quick_actions: "dashboard:view",
};

const WIDGET_MODULE_MAP: Partial<
  Record<DashboardWidgetId, keyof AdminModuleFlags>
> = {
  today_revenue: "reports",
  total_orders: "orders",
  pending_orders: "orders",
  completed_orders: "orders",
  aov: "reports",
  new_customers: "customers",
  low_stock: "inventory",
  out_of_stock: "inventory",
  expiring_inventory: "inventory",
  pending_payments: "payments",
  khata_outstanding: "khata",
  sales_trend: "reports",
  recent_orders: "orders",
  top_products: "catalog",
  inventory_alerts: "inventory",
};

const KPI_WIDGET_IDS = new Set<DashboardWidgetId>([
  "today_revenue",
  "total_orders",
  "pending_orders",
  "completed_orders",
  "aov",
  "new_customers",
  "low_stock",
  "out_of_stock",
  "expiring_inventory",
  "pending_payments",
  "khata_outstanding",
]);

interface AdminDashboardViewProps {
  snapshots: Record<AdminDateRange, AdminDashboardSnapshot>;
}

export function AdminDashboardView({ snapshots }: AdminDashboardViewProps) {
  const {
    locale,
    isDemoMode,
    roles,
    roleId,
    isAuthenticated,
    modules,
    widgets,
    toggleWidget,
    moveWidget,
  } = useAdminState();

  const dict = getAdminDictionary(locale);
  const [dateRange, setDateRange] = React.useState<AdminDateRange>("today");
  const [simulateError, setSimulateError] = React.useState(false);

  const currentRole = roles.find((role) => role.id === roleId) ?? roles[0];

  const snapshot = snapshots[dateRange];

  const isWidgetPermitted = React.useCallback(
    (widgetId: DashboardWidgetId): boolean => {
      if (!currentRole) return false;
      const perm = WIDGET_PERMISSION_MAP[widgetId];
      if (
        !hasAdminPermission({
          roleId,
          roles,
          customPermissions: currentRole.permissions,
          required: perm,
        })
      ) {
        return false;
      }
      const moduleKey = WIDGET_MODULE_MAP[widgetId];
      if (moduleKey && !modules[moduleKey]) return false;
      return true;
    },
    [currentRole, roleId, roles, modules],
  );

  const visibleWidgets = React.useMemo(
    () =>
      sortAndFilterWidgets(widgets).filter(
        (widget) => widget.visible && isWidgetPermitted(widget.id),
      ),
    [widgets, isWidgetPermitted],
  );

  const customizableWidgets = React.useMemo(
    () =>
      [...widgets]
        .sort((a, b) => a.order - b.order)
        .filter((widget) => isWidgetPermitted(widget.id)),
    [widgets, isWidgetPermitted],
  );

  if (!isDemoMode) {
    return (
      <div className="space-y-4">
        <Alert variant="info">
          <AlertTitle>{dict.unconfiguredTitle}</AlertTitle>
          <AlertDescription className="space-y-2">
            <span className="block">{dict.unconfiguredDesc}</span>
            <span className="block text-xs text-muted-foreground">
              {dict.posExclusionNote}
            </span>
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>{dict.authPage.title}</CardTitle>
            <CardDescription>{dict.authPage.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/login">{dict.signInFoundationLabel}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{dict.authPage.title}</CardTitle>
          <CardDescription>{dict.authPage.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <Link href="/login">{dict.signInFoundationLabel}</Link>
          </Button>
          <p className="text-xs text-muted-foreground">
            {dict.permissionNotice}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (simulateError) {
    return (
      <div className="space-y-4">
        <ErrorState
          title={
            locale === "hi"
              ? "डैशबोर्ड डेटा लोड नहीं हो सका (सिमुलेशन)"
              : "Unable to load dashboard metrics (Simulated)"
          }
          description={
            locale === "hi"
              ? "यह केवल UI त्रुटि पूर्वावलोकन है। पुनः प्रयास दबाकर सामान्य दृश्य पर लौटें।"
              : "This is a UI error state preview. Select retry to return to demonstration metrics."
          }
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSimulateError(false)}
            >
              {dict.retryLabel}
            </Button>
          }
        />
      </div>
    );
  }

  const kpiWidgets = visibleWidgets.filter((w) => KPI_WIDGET_IDS.has(w.id));
  const detailWidgets = visibleWidgets.filter((w) => !KPI_WIDGET_IDS.has(w.id));

  const renderKpiValue = (
    widgetId: DashboardWidgetId,
  ): {
    value: string;
    hint: string;
    badgeVariant?: "default" | "secondary" | "warning" | "error" | "outline";
  } => {
    switch (widgetId) {
      case "today_revenue":
        return {
          value: formatAdminInrFromPaise(snapshot.revenuePaise),
          hint: dict.dateRanges[dateRange],
          badgeVariant: "default",
        };
      case "total_orders":
        return {
          value: String(snapshot.totalOrders),
          hint: dict.dateRanges[dateRange],
        };
      case "pending_orders":
        return {
          value: String(snapshot.pendingOrders),
          hint:
            locale === "hi"
              ? "पैकिंग / सत्यापन प्रतीक्षित"
              : "Awaiting pack / verify",
          badgeVariant: "secondary",
        };
      case "completed_orders":
        return {
          value: String(snapshot.completedOrders),
          hint: locale === "hi" ? "डिलीवर / पूर्ण" : "Delivered / fulfilled",
        };
      case "aov":
        return {
          value: formatAdminInrFromPaise(snapshot.averageOrderValuePaise),
          hint: locale === "hi" ? "औसत ऑर्डर मूल्य" : "Per completed order",
        };
      case "new_customers":
        return {
          value: String(snapshot.newCustomers),
          hint: dict.dateRanges[dateRange],
        };
      case "low_stock":
        return {
          value: String(snapshot.lowStockCount),
          hint: locale === "hi" ? "पुनः स्टॉक आवश्यक" : "Reorder attention",
          badgeVariant: "warning",
        };
      case "out_of_stock":
        return {
          value: String(snapshot.outOfStockCount),
          hint: locale === "hi" ? "स्टोरफ्रंट पर अनुपलब्ध" : "Unavailable online",
          badgeVariant: "error",
        };
      case "expiring_inventory":
        return {
          value: String(snapshot.expiringCount),
          hint: locale === "hi" ? "बैच समाप्ति चेतावनी" : "Batch expiry alert",
          badgeVariant: "secondary",
        };
      case "pending_payments":
        return {
          value: String(snapshot.pendingPaymentCount),
          hint: locale === "hi" ? "UPI / COD सत्यापन" : "UPI / COD review",
        };
      case "khata_outstanding":
        return {
          value: formatAdminInrFromPaise(snapshot.khataOutstandingPaise),
          hint:
            locale === "hi" ? "अनुमोदित खाता बकाया" : "Approved merchant Khata",
        };
      default:
        return { value: "—", hint: "" };
    }
  };

  const maxTrendRevenue = Math.max(
    1,
    ...snapshot.salesTrend.map((point) => point.revenuePaise),
  );

  const renderDetailWidget = (widgetId: DashboardWidgetId) => {
    switch (widgetId) {
      case "sales_trend":
        return (
          <Card key={widgetId}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>{dict.widgets.sales_trend}</span>
                </CardTitle>
                <Badge variant="outline">{dict.dateRanges[dateRange]}</Badge>
              </div>
              <CardDescription>{dict.salesTrendNote}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="overflow-x-auto">
                <svg
                  role="img"
                  aria-label={`${dict.widgets.sales_trend} — ${dict.dateRanges[dateRange]}`}
                  viewBox="0 0 420 150"
                  className="h-40 w-full min-w-[280px]"
                >
                  {snapshot.salesTrend.map((point, idx) => {
                    const colWidth =
                      420 / Math.max(1, snapshot.salesTrend.length);
                    const barWidth = Math.min(36, colWidth * 0.52);
                    const heightRatio = point.revenuePaise / maxTrendRevenue;
                    const barHeight = Math.max(
                      8,
                      Math.round(heightRatio * 102),
                    );
                    const x = Math.round(
                      idx * colWidth + (colWidth - barWidth) / 2,
                    );
                    const y = 118 - barHeight;
                    return (
                      <g key={point.label}>
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx={6}
                          className="fill-primary/85"
                        />
                        <text
                          x={x + barWidth / 2}
                          y={138}
                          textAnchor="middle"
                          className="fill-muted-foreground text-[11px]"
                        >
                          {point.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                {snapshot.salesTrend.map((point) => (
                  <div
                    key={point.label}
                    className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-2.5 py-1.5"
                  >
                    <span className="text-muted-foreground">{point.label}</span>
                    <span className="font-semibold tabular-nums">
                      {formatAdminInrFromPaise(point.revenuePaise)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );

      case "recent_orders":
        return (
          <Card key={widgetId}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShoppingBag
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>{dict.widgets.recent_orders}</span>
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/orders">{dict.viewAllLabel}</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ref</TableHead>
                      <TableHead>
                        {locale === "hi" ? "ग्राहक" : "Customer"}
                      </TableHead>
                      <TableHead>
                        {locale === "hi" ? "स्थिति" : "Status"}
                      </TableHead>
                      <TableHead className="text-right">
                        {locale === "hi" ? "राशि" : "Total"}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {snapshot.recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium tabular-nums">
                          {order.reference}
                        </TableCell>
                        <TableCell>{order.customerLabel}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <Badge variant="outline" className="w-fit">
                              {getAdminLocalizedText(order.statusLabel, locale)}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">
                              {getAdminLocalizedText(
                                order.paymentStateLabel,
                                locale,
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatAdminInrFromPaise(order.totalPaise)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        );

      case "top_products":
        return (
          <Card key={widgetId}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <PackageOpen
                    className="h-4 w-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>{dict.widgets.top_products}</span>
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/products">{dict.viewAllLabel}</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {snapshot.topProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {getAdminLocalizedText(product.name, locale)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.unitsSoldLabel}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">
                    {formatAdminInrFromPaise(product.revenuePaise)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        );

      case "inventory_alerts":
        return (
          <Card key={widgetId}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Boxes className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{dict.widgets.inventory_alerts}</span>
                </CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/inventory">{dict.viewAllLabel}</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {snapshot.inventoryAlerts.map((alertItem) => (
                <div
                  key={alertItem.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {getAdminLocalizedText(alertItem.productName, locale)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getAdminLocalizedText(alertItem.detailLabel, locale)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      alertItem.issueType === "out_of_stock"
                        ? "error"
                        : "warning"
                    }
                  >
                    {alertItem.issueType === "out_of_stock"
                      ? locale === "hi"
                        ? "स्टॉक समाप्त"
                        : "Out of stock"
                      : alertItem.issueType === "expiring"
                        ? locale === "hi"
                          ? "समाप्ति निकट"
                          : "Expiring soon"
                        : locale === "hi"
                          ? "कम स्टॉक"
                          : "Low stock"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        );

      case "quick_actions":
        return (
          <Card key={widgetId}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <LayoutGrid
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <span>{dict.widgets.quick_actions}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentRole &&
                hasAdminPermission({
                  roleId,
                  roles,
                  customPermissions: currentRole.permissions,
                  required: "orders:manage",
                }) &&
                modules.orders && (
                  <Button variant="outline" className="justify-start" asChild>
                    <Link href="/orders">{dict.quickActions.reviewOrders}</Link>
                  </Button>
                )}
              {currentRole &&
                hasAdminPermission({
                  roleId,
                  roles,
                  customPermissions: currentRole.permissions,
                  required: "catalog:manage",
                }) &&
                modules.catalog && (
                  <Button variant="outline" className="justify-start" asChild>
                    <Link href="/products">
                      {dict.quickActions.manageProducts}
                    </Link>
                  </Button>
                )}
              {currentRole &&
                hasAdminPermission({
                  roleId,
                  roles,
                  customPermissions: currentRole.permissions,
                  required: "inventory:manage",
                }) &&
                modules.inventory && (
                  <Button variant="outline" className="justify-start" asChild>
                    <Link href="/inventory">
                      {dict.quickActions.checkInventory}
                    </Link>
                  </Button>
                )}
              {currentRole &&
                hasAdminPermission({
                  roleId,
                  roles,
                  customPermissions: currentRole.permissions,
                  required: "reports:view",
                }) &&
                modules.reports && (
                  <Button variant="outline" className="justify-start" asChild>
                    <Link href="/reports">{dict.quickActions.viewReports}</Link>
                  </Button>
                )}
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      <Alert variant="info">
        <AlertTitle>
          {locale === "hi"
            ? "विकास डेमो एडमिन डैशबोर्ड"
            : "Development Demo Admin Dashboard"}
        </AlertTitle>
        <AlertDescription className="space-y-1 text-xs">
          <span className="block">{dict.demoNotice}</span>
          <span className="block text-muted-foreground">
            {dict.posExclusionNote}
          </span>
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Dashboard date range"
        >
          {(["today", "7d", "30d"] as AdminDateRange[]).map((rangeKey) => (
            <Button
              key={rangeKey}
              type="button"
              size="sm"
              variant={dateRange === rangeKey ? "primary" : "outline"}
              aria-pressed={dateRange === rangeKey}
              onClick={() => setDateRange(rangeKey)}
            >
              {dict.dateRanges[rangeKey]}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSimulateError(true)}
          >
            {dict.simulateErrorLabel}
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                {dict.customizeWidgetsButton}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{dict.widgetVisibilityTitle}</DialogTitle>
                <DialogDescription>{dict.permissionNotice}</DialogDescription>
              </DialogHeader>
              <div className="space-y-2 py-2">
                {customizableWidgets.map((widget, idx) => (
                  <div
                    key={widget.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-sm font-medium">
                      <Checkbox
                        checked={widget.visible}
                        onCheckedChange={() => toggleWidget(widget.id)}
                        aria-label={dict.widgets[widget.id]}
                      />
                      <span className="truncate">
                        {dict.widgets[widget.id]}
                      </span>
                    </label>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={idx === 0}
                        onClick={() => moveWidget(widget.id, "up")}
                      >
                        {dict.moveUp}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={idx === customizableWidgets.length - 1}
                        onClick={() => moveWidget(widget.id, "down")}
                      >
                        {dict.moveDown}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {visibleWidgets.length === 0 ? (
        <EmptyState
          title={dict.emptyDashboardTitle}
          description={dict.emptyDashboardDesc}
        />
      ) : (
        <>
          {kpiWidgets.length > 0 && (
            <section
              aria-label="Key metrics"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {kpiWidgets.map((widget) => {
                const metric = renderKpiValue(widget.id);
                return (
                  <Card key={widget.id}>
                    <CardHeader className="space-y-1 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-xs font-medium text-muted-foreground">
                          {dict.widgets[widget.id]}
                        </CardTitle>
                        {metric.badgeVariant && (
                          <Badge variant={metric.badgeVariant}>Demo</Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <p className="text-2xl font-bold tracking-tight tabular-nums">
                        {metric.value}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {metric.hint}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </section>
          )}

          {detailWidgets.length > 0 && (
            <section
              aria-label="Operational insights"
              className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            >
              {detailWidgets.map((widget) => renderDetailWidget(widget.id))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
