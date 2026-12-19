"use client";
import { useFeatures } from "@okmart/ui/features";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  EmptyState,
  Heart,
  Lock,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  UserX,
  Wallet,
  cn,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface AccountShellProps {
  title: string;
  subtitle?: string;
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  allowGuestOverview?: boolean;
  children: React.ReactNode;
}

export function AccountShell({
  title,
  subtitle,
  authConfig,
  isDemoMode,
  allowGuestOverview = false,
  children,
}: AccountShellProps) {
  const pathname = usePathname();
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const sessionStatus = useStorefrontStore((s) => s.sessionStatus);
  const customerProfile = useStorefrontStore((s) => s.customerProfile);
  const activateSyntheticDemoSession = useStorefrontStore(
    (s) => s.activateSyntheticDemoSession,
  );
  const logoutCustomerSession = useStorefrontStore(
    (s) => s.logoutCustomerSession,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const isAuthenticated =
    sessionStatus === "authenticated" && !!customerProfile;
  const isDashboard = pathname === "/account";

  const navLinks = [
    {
      href: "/account",
      label: dict.account.navItems.overview,
      icon: User,
      visible: true,
    },
    {
      href: "/account/orders",
      label: dict.account.navItems.orders,
      icon: ShoppingBag,
      visible: true,
    },
    {
      href: "/account/wishlist",
      label: dict.account.navItems.wishlist,
      icon: Heart,
      visible: flags.wishlist,
    },
    {
      href: "/account/addresses",
      label: dict.account.navItems.addresses,
      icon: MapPin,
      visible: true,
    },
    {
      href: "/account/khata",
      label: dict.account.navItems.khata,
      icon: Wallet,
      visible: flags.khata && authConfig.khataEnabled,
    },
    {
      href: "/account/profile",
      label: dict.account.navItems.profile,
      icon: User,
      visible: true,
    },
    {
      href: "/account/settings",
      label: dict.account.navItems.settings,
      icon: Settings,
      visible: true,
    },
    {
      href: "/account/sessions",
      label: dict.account.navItems.sessions,
      icon: ShieldCheck,
      visible: true,
    },
    {
      href: "/account/privacy",
      label: dict.account.navItems.privacy,
      icon: UserX,
      visible: true,
    },
  ].filter((item) => item.visible);

  const showGate = !isAuthenticated && !allowGuestOverview;
  const safeReturnTo = `/login?returnTo=${encodeURIComponent(pathname || "/account")}`;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 pb-24 md:pb-10 lg:px-6">
      <header className="flex flex-col gap-3 border-b border-[var(--okmart-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {isDemoMode ? (
              <Badge variant="default">{dict.home.demoBadge}</Badge>
            ) : null}
            {isAuthenticated ? (
              <Badge variant="secondary">{dict.account.demoSessionBadge}</Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-sm text-[var(--okmart-muted-fg)]">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isDashboard ? (
            <Button asChild variant="outline" size="sm" className="min-h-11">
              <Link href="/account">{dict.account.backToAccount}</Link>
            </Button>
          ) : null}
          {isAuthenticated ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logoutCustomerSession}
              className="min-h-11"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {dict.account.logoutButton}
            </Button>
          ) : null}
        </div>
      </header>

      {!isDemoMode ? (
        <Alert variant="info">
          <AlertDescription>
            {dict.home.unconfiguredDescription}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label={dict.account.dashboardTitle}
          className="hidden lg:col-span-3 lg:block"
        >
          <nav className="space-y-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-2">
            {navLinks.map((item) => {
              const IconComp = item.icon;
              const active =
                item.href === "/account"
                  ? pathname === "/account"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-2.5 rounded-[var(--okmart-radius-sm)] px-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--okmart-accent)] font-semibold text-[var(--okmart-accent-fg)]"
                      : "text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                  )}
                >
                  <IconComp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-5 lg:col-span-9">
          {showGate ? (
            <EmptyState
              icon={<Lock className="h-5 w-5" aria-hidden="true" />}
              title={
                sessionStatus === "expired"
                  ? dict.account.expiredTitle
                  : sessionStatus === "verification_required"
                    ? dict.account.verificationReqTitle
                    : sessionStatus === "disabled" ||
                        sessionStatus === "service_unavailable"
                      ? dict.account.disabledTitle
                      : dict.account.guestTitle
              }
              description={
                sessionStatus === "expired"
                  ? dict.account.expiredDescription
                  : dict.account.guestDescription
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button asChild variant="primary" className="min-h-11">
                    <Link href={safeReturnTo}>{dict.account.signInCta}</Link>
                  </Button>
                  {isDemoMode ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => activateSyntheticDemoSession("mobile_otp")}
                      className="min-h-11"
                    >
                      {dict.auth.demoSignInMobileButton}
                    </Button>
                  ) : null}
                </div>
              }
            />
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}
