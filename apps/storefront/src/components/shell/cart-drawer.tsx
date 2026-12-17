"use client";

import Link from "next/link";
import {
  Button,
  EmptyState,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  ShoppingCart,
} from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export function CartDrawer() {
  const language = useStorefrontStore((s) => s.language);
  const open = useStorefrontStore((s) => s.isCartDrawerOpen);
  const setOpen = useStorefrontStore((s) => s.setCartDrawerOpen);
  const dict = getStorefrontDictionary(language);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{dict.cart.drawerTitle}</SheetTitle>
          <SheetDescription>{dict.cart.drawerDescription}</SheetDescription>
        </SheetHeader>

        <div className="my-4 flex-1">
          <EmptyState
            icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
            title={dict.cart.emptyTitle}
            description={dict.cart.emptyDescription}
            action={
              <SheetClose asChild>
                <Button variant="primary">{dict.cart.continueShopping}</Button>
              </SheetClose>
            }
          />
        </div>

        <SheetFooter>
          <SheetClose asChild>
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/cart">{dict.cart.viewCartPage}</Link>
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
