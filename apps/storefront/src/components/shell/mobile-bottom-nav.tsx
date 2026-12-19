"use client";
import { useFeatures } from "@okmart/ui/features";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingCart, User, cn } from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export function MobileBottomNav() {
  const pathname = usePathname();
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItemCount = useStorefrontStore((s) => s.cartItemCount);

  const dict = getStorefrontDictionary(hydrated ? language : "en");
  const displayCount = hydrated ? cartItemCount : 0;

  const items = [
    {
      id: "home" as const,
      href: "/",
      label: dict.nav.home,
      Icon: Home,
      isActive: pathname === "/",
    },
    {
      id: "categories" as const,
      href: "/categories",
      label: dict.nav.categories,
      Icon: LayoutGrid,
      isActive:
        pathname.startsWith("/categories") || pathname.startsWith("/category"),
    },
    {
      id: "cart" as const,
      href: "/cart",
      label: dict.nav.cart,
      Icon: ShoppingCart,
      isActive: pathname.startsWith("/cart"),
      badge: displayCount,
    },
    {
      id: "account" as const,
      href: "/account",
      label: dict.nav.account,
      Icon: User,
      isActive:
        pathname.startsWith("/account") || pathname.startsWith("/login"),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-[var(--okmart-z-sticky)] border-t border-[var(--okmart-border)] bg-[var(--okmart-surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid auto-cols-fr grid-flow-col">
        {items
          .filter((i) =>
            i.id === "categories"
              ? flags.catalog
              : i.id === "cart"
                ? flags.orders
                : true,
          )
          .map(({ id, href, label, Icon, isActive, badge }) => (
            <li key={id}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                aria-label={
                  typeof badge === "number"
                    ? `${label} (${badge} ${dict.cart.itemsLabel})`
                    : label
                }
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-[var(--okmart-primary)] font-semibold"
                    : "text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
                )}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {typeof badge === "number" ? (
                    <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--okmart-primary)] px-1 text-[10px] font-bold leading-4 text-[var(--okmart-primary-fg)] tabular-nums">
                      {badge}
                    </span>
                  ) : null}
                </span>
                <span className="truncate">{label}</span>
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
