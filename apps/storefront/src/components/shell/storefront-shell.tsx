"use client";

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
        {children}
      </main>

      <SiteFooter config={config} />
      <StickyCartBar />
      <MobileBottomNav />
      <CartDrawer isDemoMode={isDemoMode} checkoutConfig={checkoutConfig} />
      <ProductQuickView />
    </div>
  );
}
