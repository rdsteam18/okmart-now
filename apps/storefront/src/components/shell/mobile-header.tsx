"use client";

import Link from "next/link";
import { Store, ThemeToggle } from "@okmart/ui";
import type { StorefrontShellConfig } from "@/lib/config/storefront-config";
import { LanguageToggle } from "./language-toggle";
import { LocationSelector } from "./location-selector";
import { SearchBar } from "./search-bar";

interface MobileHeaderProps {
  config: StorefrontShellConfig;
}

export function MobileHeader({ config }: MobileHeaderProps) {
  return (
    <header className="market-header sticky top-0 z-[var(--okmart-z-sticky)] border-b border-[var(--okmart-border)] bg-[var(--okmart-surface)] pt-[env(safe-area-inset-top)] md:hidden">
      <div className="space-y-2 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-11 min-w-0 items-center gap-1.5 text-sm font-bold tracking-tight text-[var(--okmart-fg)]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="truncate">{config.storeName}</span>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            {config.features.locationSelector ? (
              <LocationSelector
                presets={config.sampleLocationPresets}
                compact
                className="max-w-[106px] px-2"
              />
            ) : null}
            {config.features.languageSwitcher ? (
              <LanguageToggle className="px-2" />
            ) : null}
            {config.features.themeToggle ? (
              <ThemeToggle variant="compact" className="px-2 [&_span]:hidden" />
            ) : null}
          </div>
        </div>

        {config.features.search ? <SearchBar idPrefix="mobile" /> : null}
      </div>
    </header>
  );
}
