"use client";

import Link from "next/link";
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@okmart/ui";
import { FreeDeliveryProgress } from "@/components/cart/free-delivery-progress";
import { formatInrFromPaise } from "@/lib/catalog/format";
import type { CheckoutMerchantConfig } from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CartContents } from "./cart-contents";

interface CartDrawerProps {
  isDemoMode?: boolean;
  checkoutConfig?: CheckoutMerchantConfig;
}

export function CartDrawer({
  isDemoMode = false,
  checkoutConfig,
}: CartDrawerProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const open = useStorefrontStore((s) => s.isCartDrawerOpen);
  const setOpen = useStorefrontStore((s) => s.setCartDrawerOpen);
  const cartItems = useStorefrontStore((s) => s.cartItems);

  const dict = getStorefrontDictionary(hydrated ? language : "en");
  const items = hydrated ? Object.values(cartItems) : [];
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.sellingPricePaise * item.quantity,
    0,
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{dict.cart.drawerTitle}</SheetTitle>
          <SheetDescription>{dict.cart.drawerDescription}</SheetDescription>
        </SheetHeader>

        {items.length > 0 && checkoutConfig?.freeDeliveryThresholdPaise ? (
          <div className="pt-2">
            <FreeDeliveryProgress
              thresholdPaise={checkoutConfig.freeDeliveryThresholdPaise}
              subtotalPaise={subtotalPaise}
            />
          </div>
        ) : null}

        <div className="my-2 flex-1 overflow-y-auto pr-1">
          <CartContents
            emptyAction={
              <SheetClose asChild>
                <Button variant="primary">{dict.cart.continueShopping}</Button>
              </SheetClose>
            }
          />
        </div>

        <SheetFooter className="flex-col gap-2 border-t border-[var(--okmart-border)] pt-3 sm:flex-col">
          {items.length > 0 ? (
            <div className="flex w-full items-center justify-between text-sm font-bold text-[var(--okmart-fg)]">
              <span>{dict.cartFull.itemsSubtotalLabel}</span>
              <span className="tabular-nums">
                {formatInrFromPaise(subtotalPaise)}
              </span>
            </div>
          ) : null}

          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <SheetClose asChild>
              <Button asChild variant="outline" className="min-h-11 flex-1">
                <Link href="/cart">{dict.cart.viewCartPage}</Link>
              </Button>
            </SheetClose>
            {items.length > 0 && isDemoMode ? (
              <SheetClose asChild>
                <Button asChild variant="primary" className="min-h-11 flex-1">
                  <Link href="/checkout">
                    {dict.cartFull.proceedToCheckout}
                  </Link>
                </Button>
              </SheetClose>
            ) : null}
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
