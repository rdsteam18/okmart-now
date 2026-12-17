"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@okmart/ui";
import { hasAdminPermission } from "@/lib/admin/helpers";
import type { AdminNavItemId } from "@/lib/admin/types";
import { ADMIN_NAV_ITEMS } from "@/lib/data/demo-admin";
import { getAdminDictionary } from "@/lib/i18n/dictionary";
import { useAdminState } from "@/components/shell/admin-state-provider";

interface AdminOpsGuardProps {
  itemId: AdminNavItemId;
  children: React.ReactNode;
}

export function AdminOpsGuard({ itemId, children }: AdminOpsGuardProps) {
  const { locale, isDemoMode, roles, roleId, isAuthenticated, modules } =
    useAdminState();
  const dict = getAdminDictionary(locale);

  const navItem = ADMIN_NAV_ITEMS.find((item) => item.id === itemId);
  const currentRole = roles.find((r) => r.id === roleId) ?? roles[0];

  if (!isDemoMode) {
    return (
      <Alert variant="info">
        <AlertTitle>{dict.unconfiguredTitle}</AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">{dict.unconfiguredDesc}</span>
          <Button size="sm" asChild>
            <Link href="/login">{dict.signInFoundationLabel}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!isAuthenticated) {
    return (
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
    );
  }

  if (navItem?.moduleKey && !modules[navItem.moduleKey]) {
    return (
      <Alert variant="warning">
        <AlertTitle>
          {locale === "hi"
            ? "मॉड्यूल अक्षम है"
            : "Module disabled in merchant configuration"}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">
            {locale === "hi"
              ? "यह सुविधा वर्तमान मर्चेंट मॉड्यूल फ़्लैग में सक्रिय नहीं है।"
              : "This feature is disabled in current merchant feature flags."}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">{dict.authPage.returnToDashboard}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const permitted =
    Boolean(navItem) &&
    Boolean(currentRole) &&
    hasAdminPermission({
      roleId,
      roles,
      customPermissions: currentRole.permissions,
      required: navItem!.requiredPermission,
    });

  if (!permitted) {
    return (
      <Alert variant="warning">
        <AlertTitle>
          {locale === "hi"
            ? "वर्तमान भूमिका के लिए छिपा हुआ मॉड्यूल"
            : "Restricted for selected preview role"}
        </AlertTitle>
        <AlertDescription className="space-y-2">
          <span className="block">{dict.permissionNotice}</span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">{dict.authPage.returnToDashboard}</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertTitle className="flex flex-wrap items-center gap-2">
          <span>{dict.nav[itemId]}</span>
          <Badge variant="outline">
            {locale === "hi" ? "फ्रंटएंड सिमुलेशन" : "Frontend Simulation"}
          </Badge>
        </AlertTitle>
        <AlertDescription className="space-y-1 text-xs">
          <span className="block">{dict.demoNotice}</span>
          <span className="block text-muted-foreground">
            {dict.permissionNotice}
          </span>
        </AlertDescription>
      </Alert>
      {children}
    </div>
  );
}
