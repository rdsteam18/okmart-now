"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "@okmart/ui";
import { formatInrFromPaise } from "@/lib/catalog/format";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

function subscribeScroll(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function getHasScrolledSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.scrollY > 160;
}

export function StickyCartBar() {
  const pathname = usePathname();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const cartItemCount = useStorefrontStore((s) => s.cartItemCount);
  const hasScrolled = React.useSyncExternalStore(
    subscribeScroll,
    getHasScrolledSnapshot,
    () => false,
  );

  if (!hydrated || cartItemCount <= 0 || !hasScrolled) return null;

  // Hide on routes that already display cart/checkout/purchase bars to avoid sticky overlaps.
  if (
    pathname.startsWith("/cart") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/product") ||
    pathname.startsWith("/dev-preview")
  ) {
    return null;
  }

  const locale = language;
  const dict = getStorefrontDictionary(locale);
  const subtotalPaise = Object.values(cartItems).reduce(
    (sum, item) => sum + item.sellingPricePaise * item.quantity,
    0,
  );

  return (
    <div
      aria-label={dict.cart.openDrawer}
      className="fixed inset-x-0 bottom-14 z-[var(--okmart-z-sticky)] px-3 pb-2 md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-primary)] px-4 py-2.5 text-[var(--okmart-primary-fg)] shadow-[var(--okmart-shadow-lg)]">
        <div className="flex items-center gap-2.5 text-xs font-semibold tabular-nums">
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {cartItemCount} {dict.cart.itemsLabel} ·{" "}
            {formatInrFromPaise(subtotalPaise)}
          </span>
        </div>
        <Link
          href="/cart"
          className="inline-flex min-h-9 shrink-0 items-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-surface)] px-3 text-xs font-bold text-[var(--okmart-primary)]"
        >
          {dict.cartFull.stickyCartViewLabel}
        </Link>
      </div>
    </div>
  );
}
