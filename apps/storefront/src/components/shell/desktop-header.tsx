"use client";
import { useFeatures } from "@okmart/ui/features";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge, ShoppingCart, Store, ThemeToggle, User, cn } from "@okmart/ui";
import type { StorefrontShellConfig } from "@/lib/config/storefront-config";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { LanguageToggle } from "./language-toggle";
import { LocationSelector } from "./location-selector";
import { SearchBar } from "./search-bar";

interface DesktopHeaderProps {
  config: StorefrontShellConfig;
}

export function DesktopHeader({ config }: DesktopHeaderProps) {
  const pathname = usePathname();
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItemCount = useStorefrontStore((s) => s.cartItemCount);
  const setCartDrawerOpen = useStorefrontStore((s) => s.setCartDrawerOpen);

  const dict = getStorefrontDictionary(hydrated ? language : "en");
  const displayCount = hydrated ? cartItemCount : 0;

  return (
    <header className="sticky top-0 z-[var(--okmart-z-sticky)] hidden border-b border-[var(--okmart-border)] bg-[var(--okmart-surface)] md:block">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3.5 lg:gap-4 lg:px-6">
        <div className="flex items-center gap-2 shrink-0 lg:gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--okmart-radius)] px-1 text-base font-bold tracking-tight text-[var(--okmart-fg)] lg:text-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{config.storeName}</span>
          </Link>

          {config.features.locationSelector ? (
            <LocationSelector
              presets={config.sampleLocationPresets}
              className="max-w-[140px] lg:max-w-[220px]"
            />
          ) : null}
        </div>

        {config.features.search ? (
          <div className="min-w-0 flex-1 max-w-xl">
            <SearchBar idPrefix="desktop" />
          </div>
        ) : null}

        <div className="flex items-center gap-1.5 shrink-0 lg:gap-2">
          {config.features.languageSwitcher ? <LanguageToggle /> : null}
          {config.features.themeToggle ? (
            <ThemeToggle
              variant="compact"
              className="[&_span]:hidden lg:[&_span]:inline"
            />
          ) : null}

          <Link
            href="/account"
            aria-label={dict.nav.account}
            aria-current={pathname.startsWith("/account") ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2.5 text-sm font-medium text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors hover:bg-[var(--okmart-muted)] lg:px-3",
              pathname.startsWith("/account") &&
                "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]",
            )}
          >
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{dict.nav.account}</span>
          </Link>

          {flags.orders && (
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`${dict.cart.openDrawer} (${displayCount} ${dict.cart.itemsLabel})`}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--okmart-radius)] bg-[var(--okmart-primary)] px-3 text-sm font-semibold text-[var(--okmart-primary-fg)] shadow-[var(--okmart-shadow-sm)] transition-opacity hover:opacity-90 lg:gap-2 lg:px-3.5"
            >
              <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dict.nav.cart}</span>
              <Badge
                variant="secondary"
                className="min-w-6 justify-center tabular-nums"
              >
                {displayCount}
              </Badge>
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Primary categories"
        className="border-t border-[var(--okmart-border)] bg-[var(--okmart-bg)]"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6">
          <ul className="flex items-center gap-1">
            {config.primaryNav.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-10 items-center border-b-2 px-3.5 text-sm font-medium transition-colors",
                      isActive
                        ? "border-[var(--okmart-primary)] text-[var(--okmart-primary)] font-semibold"
                        : "border-transparent text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
                    )}
                  >
                    {dict.nav[item.id]}
                  </Link>
                </li>
              );
            })}
          </ul>
          <span className="text-xs text-[var(--okmart-muted-fg)]">
            {dict.controls.storeStatusPlaceholder}
          </span>
        </div>
      </nav>
    </header>
  );
}
