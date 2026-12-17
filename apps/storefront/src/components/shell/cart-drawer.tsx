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
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { CartContents } from "./cart-contents";

export function CartDrawer() {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const open = useStorefrontStore((s) => s.isCartDrawerOpen);
  const setOpen = useStorefrontStore((s) => s.setCartDrawerOpen);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{dict.cart.drawerTitle}</SheetTitle>
          <SheetDescription>{dict.cart.drawerDescription}</SheetDescription>
        </SheetHeader>

        <div className="my-4 flex-1">
          <CartContents
            emptyAction={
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
