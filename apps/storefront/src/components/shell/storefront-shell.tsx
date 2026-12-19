"use client";
import Link from "next/link";

import { useFeatures } from "@okmart/ui/features";
import { featureForPath } from "@okmart/domain";
import { usePathname } from "next/navigation";
import * as React from "react";
import { StickyCartBar } from "@/components/cart/sticky-cart-bar";
import { ProductQuickView } from "@/components/product/product-quick-view";
import type { CheckoutMerchantConfig } from "@/lib/checkout/types";
import type { StorefrontShellConfig } from "@/lib/config/storefront-config";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AnnouncementBar } from "./announcement-bar";
import { CartDrawer } from "./cart-drawer";
import { DesktopHeader } from "./desktop-header";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileHeader } from "./mobile-header";
import { StorefrontPwaManager } from "./pwa-manager";
import { SiteFooter } from "./site-footer";

interface StorefrontShellProps {
  config: StorefrontShellConfig;
  isDemoMode?: boolean;
  checkoutConfig?: CheckoutMerchantConfig;
  children: React.ReactNode;
}

export function StorefrontShell({
  config,
  isDemoMode = false,
  checkoutConfig,
  children,
}: StorefrontShellProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const hydrateFromStorage = useStorefrontStore((s) => s.hydrateFromStorage);

  React.useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const flags = useFeatures();
  const path = usePathname();
  const required = featureForPath(path);
  const blocked = required && !flags[required];
  config = {
    ...config,
    features: {
      ...config.features,
      search: flags.catalog && config.features.search,
      languageSwitcher: flags.hindi && config.features.languageSwitcher,
      announcementBar: flags.banners && config.features.announcementBar,
      locationSelector: flags.delivery && config.features.locationSelector,
    },
    primaryNav: config.primaryNav.filter((n) => {
      const f = featureForPath(n.href);
      return !f || flags[f];
    }),
  };
  React.useEffect(() => {
    if (!hydrated) return;
    const state = useStorefrontStore.getState();
    if (!flags.hindi && state.language === "hi") state.setLanguage("en");
    if (!flags.orders) state.setCartDrawerOpen(false);
    if (!flags.coupons) state.appliedCoupons.forEach(state.removeCoupon);
    if (state.selectedPaymentMethod && !flags[state.selectedPaymentMethod])
      state.setSelectedPaymentMethod(undefined);
    if (!flags[state.fulfillmentMethod]) {
      const alt = (["instant", "scheduled", "pickup"] as const).find(
        (k) => flags[k],
      );
      if (alt) state.setFulfillmentMethod(alt);
    }
  }, [flags, hydrated, path]);
  const activeLang = hydrated ? language : config.defaultLanguage;
  const dict = getStorefrontDictionary(activeLang);

  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--okmart-z-tooltip)] focus:rounded-[var(--okmart-radius)] focus:bg-[var(--okmart-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--okmart-primary-fg)] focus:shadow-[var(--okmart-shadow-lg)]"
      >
        {dict.skipToContent}
      </a>

      {config.features.announcementBar ? (
        <AnnouncementBar announcement={config.announcement} />
      ) : null}

      <DesktopHeader config={config} />
      <MobileHeader config={config} />

      <main id="main-content" className="flex-1">
        <StorefrontPwaManager locale={activeLang} />
        {blocked ? (
          <section className="mx-auto p-8 max-w-lg">
            <h1 className="font-bold text-xl">
              {activeLang === "hi"
                ? "यह सुविधा अभी उपलब्ध नहीं है"
                : "Currently unavailable"}
            </h1>
            <Link className="underline" href="/">
              {dict.nav.home}
            </Link>
          </section>
        ) : (
          children
        )}
      </main>

      <SiteFooter config={config} />
      {flags.orders && <StickyCartBar />}
      <MobileBottomNav />
      {flags.orders && (
        <CartDrawer isDemoMode={isDemoMode} checkoutConfig={checkoutConfig} />
      )}
      {flags.catalog && <ProductQuickView />}
    </div>
  );
}
