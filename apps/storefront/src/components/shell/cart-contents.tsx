"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  EmptyState,
  Minus,
  Plus,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  formatInrFromPaise,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CartContentsProps {
  emptyAction?: React.ReactNode;
}

export function CartContents({ emptyAction }: CartContentsProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const incrementCartItem = useStorefrontStore((s) => s.incrementCartItem);
  const decrementCartItem = useStorefrontStore((s) => s.decrementCartItem);
  const removeCartItem = useStorefrontStore((s) => s.removeCartItem);
  const clearDemoCart = useStorefrontStore((s) => s.clearDemoCart);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);
  const items = hydrated ? Object.values(cartItems) : [];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
        title={dict.cart.emptyTitle}
        description={dict.cart.emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertDescription>{dict.cartAdditions.demoNotice}</AlertDescription>
      </Alert>

      <ul className="space-y-3">
        {items.map((item) => {
          const itemName = getLocalizedText(item.name, locale);
          return (
            <li
              key={item.key}
              className="flex items-center gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-muted)]">
                <Image
                  src={sanitizeImageSrc(item.imageSrc, FALLBACK_PRODUCT_IMAGE)}
                  alt={itemName}
                  width={56}
                  height={56}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <Link
                  href={`/product/${item.slug}`}
                  className="block truncate text-sm font-semibold text-[var(--okmart-fg)] hover:underline"
                >
                  {itemName}
                </Link>
                <p className="text-xs text-[var(--okmart-muted-fg)]">
                  {item.unitText} ·{" "}
                  <span className="font-semibold text-[var(--okmart-fg)] tabular-nums">
                    {formatInrFromPaise(item.sellingPricePaise)}
                  </span>
                </p>
              </div>

              <div
                role="group"
                aria-label={`${itemName} quantity`}
                className="inline-flex min-h-11 shrink-0 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)] sm:min-h-9"
              >
                <button
                  type="button"
                  onClick={() => decrementCartItem(item.key)}
                  aria-label={`${dict.product.decreaseQty}: ${itemName}`}
                  className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-l-[var(--okmart-radius)] hover:opacity-85 sm:h-9 sm:w-8"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-6 text-center text-xs font-bold tabular-nums">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => incrementCartItem(item.key)}
                  aria-label={`${dict.product.increaseQty}: ${itemName}`}
                  className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-r-[var(--okmart-radius)] hover:opacity-85 sm:h-9 sm:w-8"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeCartItem(item.key)}
                aria-label={`${dict.productDetail.removeFromCart}: ${itemName}`}
                className="inline-flex h-11 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] text-[var(--okmart-muted-fg)] hover:bg-[var(--okmart-muted)] hover:text-[var(--okmart-error)] sm:h-9 sm:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={clearDemoCart}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.cartAdditions.clearDemoCart}</span>
        </Button>
      </div>
    </div>
  );
}
