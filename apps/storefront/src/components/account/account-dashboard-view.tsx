"use client";
import { useFeatures } from "@okmart/ui/features";

import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CheckCircle2,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  UserX,
  Wallet,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { formatMaskedMobile } from "@/lib/auth/validation";
import { formatInrFromPaise } from "@/lib/catalog/format";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface AccountDashboardViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  demoOrdersCount?: number;
  activeTrackOrder?: { id: string; orderReference: string };
  khataAvailableCreditPaise?: number;
}

export function AccountDashboardView({
  authConfig,
  isDemoMode,
  demoOrdersCount,
  activeTrackOrder,
  khataAvailableCreditPaise,
}: AccountDashboardViewProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const sessionStatus = useStorefrontStore((s) => s.sessionStatus);
  const customerProfile = useStorefrontStore((s) => s.customerProfile);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const activateSyntheticDemoSession = useStorefrontStore(
    (s) => s.activateSyntheticDemoSession,
  );
  const logoutCustomerSession = useStorefrontStore(
    (s) => s.logoutCustomerSession,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);
  const isAuthenticated =
    sessionStatus === "authenticated" && customerProfile !== null;
  const displayWishlistCount = hydrated ? wishlistIds.length : 0;

  const dashboardCards = [
    {
      href: "/account/orders",
      title: dict.account.navItems.orders,
      description:
        isAuthenticated && typeof demoOrdersCount === "number"
          ? `${demoOrdersCount} ${dict.orders.filters.all} · ${dict.account.cards.ordersDesc}`
          : dict.account.cards.ordersDesc,
      icon: ShoppingBag,
      visible: true,
    },
    {
      href: "/account/wishlist",
      title: dict.account.navItems.wishlist,
      description:
        displayWishlistCount > 0
          ? `${displayWishlistCount} ${dict.orders.itemsWord} · ${dict.account.cards.wishlistDesc}`
          : dict.account.cards.wishlistDesc,
      icon: Heart,
      visible: flags.wishlist,
    },
    {
      href: "/account/addresses",
      title: dict.account.navItems.addresses,
      description: dict.account.cards.addressesDesc,
      icon: MapPin,
      visible: true,
    },
    {
      href: "/account/khata",
      title: dict.account.navItems.khata,
      description:
        isAuthenticated && typeof khataAvailableCreditPaise === "number"
          ? `${dict.khata.availableLabel}: ${formatInrFromPaise(khataAvailableCreditPaise)}`
          : dict.account.cards.khataDesc,
      icon: Wallet,
      visible: flags.khata && authConfig.khataEnabled,
    },
    {
      href: "/account/profile",
      title: dict.account.navItems.profile,
      description: dict.account.cards.profileDesc,
      icon: User,
      visible: true,
    },
    {
      href: "/account/settings",
      title: dict.account.navItems.settings,
      description: dict.account.cards.settingsDesc,
      icon: Settings,
      visible: true,
    },
    {
      href: "/account/sessions",
      title: dict.account.navItems.sessions,
      description: dict.account.cards.sessionsDesc,
      icon: ShieldCheck,
      visible: true,
    },
    {
      href: "/account/privacy",
      title: dict.account.navItems.privacy,
      description: dict.account.cards.privacyDesc,
      icon: UserX,
      visible: true,
    },
    {
      href: "/contact",
      title: dict.account.cards.helpTitle,
      description: dict.account.cards.helpDesc,
      icon: HelpCircle,
      visible: true,
    },
  ].filter((c) => c.visible);

  return (
    <AccountShell
      title={dict.account.dashboardTitle}
      subtitle={dict.account.dashboardSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      allowGuestOverview
    >
      {isAuthenticated ? (
        <Card>
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[var(--okmart-fg)]">
                  {customerProfile.fullName}
                </h2>
                <Badge variant="outline">
                  <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                  {customerProfile.mobileVerified
                    ? dict.account.verifiedBadge
                    : dict.account.unverifiedBadge}
                </Badge>
              </div>
              {customerProfile.email ? (
                <p className="text-xs text-[var(--okmart-muted-fg)]">
                  {customerProfile.email}
                </p>
              ) : null}
              {customerProfile.mobile ? (
                <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
                  {formatMaskedMobile(customerProfile.mobile)}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTrackOrder ? (
                <Button
                  asChild
                  variant="primary"
                  size="sm"
                  className="min-h-11"
                >
                  <Link href={`/account/orders/${activeTrackOrder.id}/track`}>
                    {dict.orders.trackOrder} ({activeTrackOrder.orderReference})
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="outline" size="sm" className="min-h-11">
                <Link href="/account/profile">
                  {dict.account.navItems.profile}
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={logoutCustomerSession}
                className="min-h-11 text-[var(--okmart-error)]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {dict.account.logoutButton}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[var(--okmart-fg)]">
                {sessionStatus === "expired"
                  ? dict.account.expiredTitle
                  : dict.account.guestTitle}
              </h2>
              <p className="text-xs text-[var(--okmart-muted-fg)]">
                {sessionStatus === "expired"
                  ? dict.account.expiredDescription
                  : dict.account.guestDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button asChild variant="primary" size="sm" className="min-h-11">
                <Link href="/login?returnTo=/account">
                  {dict.account.signInCta}
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="min-h-11">
                <Link href="/register?returnTo=/account">
                  {dict.account.registerCta}
                </Link>
              </Button>
              {isDemoMode ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => activateSyntheticDemoSession("mobile_otp")}
                  className="min-h-11"
                >
                  {dict.auth.demoSignInMobileButton}
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardCards.map((card) => {
          const IconComp = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)] transition-colors hover:border-[var(--okmart-primary)]"
            >
              <div className="space-y-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-accent)] text-[var(--okmart-primary)]">
                  <IconComp className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-sm font-bold text-[var(--okmart-fg)] group-hover:text-[var(--okmart-primary)]">
                  {card.title}
                </h3>
                <p className="text-xs text-[var(--okmart-muted-fg)]">
                  {card.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </AccountShell>
  );
}
