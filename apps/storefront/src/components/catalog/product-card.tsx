"use client";
import { useFeatures } from "@okmart/ui/features";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge, Button, Card, Eye, Heart, Minus, Plus, cn } from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  calculateDiscountPercent,
  formatInrFromPaise,
  getActiveVariant,
  getLocalizedText,
  isVariantAvailable,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import {
  buildCartItemKey,
  useStorefrontStore,
} from "@/lib/state/storefront-store";

export interface ProductCardProps {
  product: Product;
  priority?: boolean;
  className?: string;
}

export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const addDemoCartItem = useStorefrontStore((s) => s.addDemoCartItem);
  const incrementCartItem = useStorefrontStore((s) => s.incrementCartItem);
  const decrementCartItem = useStorefrontStore((s) => s.decrementCartItem);
  const toggleWishlistItem = useStorefrontStore((s) => s.toggleWishlistItem);
  const openQuickView = useStorefrontStore((s) => s.openQuickView);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);
  const variant = getActiveVariant(product);
  const available = isVariantAvailable(variant);

  const safeSrc = sanitizeImageSrc(product.image.src);
  const [imgSrc, setImgSrc] = React.useState(safeSrc);

  const productName = getLocalizedText(product.name, locale);
  const imageAlt = getLocalizedText(product.image.alt, locale, productName);

  const discountPct = variant
    ? calculateDiscountPercent(
        variant.pricing.sellingPricePaise,
        variant.pricing.mrpPaise,
      )
    : null;

  const cartKey = variant
    ? buildCartItemKey(product.id, variant.id)
    : product.id;
  const qty = hydrated ? (cartItems[cartKey]?.quantity ?? 0) : 0;
  const wishlisted = hydrated ? wishlistIds.includes(product.id) : false;

  const promoBadgeText = discountPct
    ? `${discountPct}% ${dict.product.offSuffix}`
    : product.badge
      ? getLocalizedText(product.badge, locale)
      : null;

  return (
    <Card
      className={cn(
        "grocery-card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-[var(--okmart-shadow-md)]",
        !available && "opacity-90",
        className,
      )}
    >
      {/* Media area + floating top controls (never nested inside a link) */}
      <div className="relative aspect-[6/5] w-full overflow-hidden bg-[var(--okmart-muted)]">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-offset-[-2px]"
          aria-label={productName}
        >
          <Image
            src={imgSrc}
            alt={imageAlt}
            width={product.image.width || 320}
            height={product.image.height || 320}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 28vw, 220px"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            onError={() => {
              if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
                setImgSrc(FALLBACK_PRODUCT_IMAGE);
              }
            }}
            className="h-full w-full object-cover transition-transform duration-[var(--okmart-duration-normal)] group-hover:scale-[1.02]"
          />
        </Link>

        {promoBadgeText ? (
          <Badge
            variant="default"
            className="pointer-events-none absolute left-2 top-2 text-[11px] tabular-nums"
          >
            {promoBadgeText}
          </Badge>
        ) : null}

        {flags.wishlist && (
          <button
            type="button"
            onClick={() => toggleWishlistItem(product.id)}
            aria-pressed={wishlisted}
            aria-label={
              wishlisted
                ? `${dict.product.wishlistRemove}: ${productName}`
                : `${dict.product.wishlistAdd}: ${productName}`
            }
            className={cn(
              "absolute right-1.5 top-1.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 shadow-[var(--okmart-shadow-sm)] transition-colors hover:bg-[var(--okmart-muted)] sm:h-9 sm:w-9",
              wishlisted
                ? "text-[var(--okmart-error)]"
                : "text-[var(--okmart-muted-fg)]",
            )}
          >
            <Heart
              className={cn("h-4 w-4", wishlisted && "fill-current")}
              aria-hidden="true"
            />
          </button>
        )}

        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`${dict.productDetail.quickViewButton}: ${productName}`}
          className="absolute bottom-1.5 right-1.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors hover:border-[var(--okmart-primary)] hover:text-[var(--okmart-primary)] sm:h-9 sm:w-9"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--okmart-muted-fg)]">
            <span className="truncate font-medium">{product.brandName}</span>
            {variant?.availability.stockStatus === "low_stock" ? (
              <span className="shrink-0 font-semibold text-[var(--okmart-warning)]">
                {dict.product.lowStock}
              </span>
            ) : null}
          </div>

          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--okmart-fg)]">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-[var(--okmart-primary)] hover:underline"
            >
              {productName}
            </Link>
          </h3>

          {variant ? (
            <p className="text-xs text-[var(--okmart-muted-fg)]">
              <span>{variant.unitText}</span>
              {product.variants.length > 1 ? (
                <span className="ml-1.5 opacity-85">
                  · {product.variants.length} {dict.product.optionsLabel}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>

        {/* Price + Action row */}
        <div className="flex flex-wrap items-end justify-between gap-1 pt-1">
          <div className="min-w-0">
            {variant ? (
              <div className="flex flex-col">
                <span className="text-base font-extrabold text-[var(--okmart-fg)] tabular-nums">
                  {formatInrFromPaise(variant.pricing.sellingPricePaise)}
                </span>
                {discountPct && variant.pricing.mrpPaise ? (
                  <span className="text-xs text-[var(--okmart-muted-fg)] line-through tabular-nums">
                    {formatInrFromPaise(variant.pricing.mrpPaise)}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="shrink-0">
            {!flags.orders ? null : !available || !variant ? (
              <Button
                size="sm"
                variant="outline"
                disabled
                aria-label={`${productName} — ${dict.product.outOfStock}`}
                className="px-2.5 text-xs"
              >
                {dict.product.outOfStock}
              </Button>
            ) : qty > 0 ? (
              <div
                role="group"
                aria-label={`${productName} quantity`}
                className="inline-flex min-h-11 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)] sm:min-h-9"
              >
                <button
                  type="button"
                  onClick={() => decrementCartItem(cartKey)}
                  aria-label={`${dict.product.decreaseQty}: ${productName}`}
                  className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-l-[var(--okmart-radius)] hover:opacity-85 sm:h-9 sm:w-8"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span
                  aria-live="polite"
                  className="min-w-6 text-center text-xs font-bold tabular-nums"
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => incrementCartItem(cartKey)}
                  aria-label={`${dict.product.increaseQty}: ${productName}`}
                  className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-r-[var(--okmart-radius)] hover:opacity-85 sm:h-9 sm:w-8"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  addDemoCartItem({
                    productId: product.id,
                    variantId: variant.id,
                    slug: product.slug,
                    name: product.name,
                    unitText: variant.unitText,
                    sellingPricePaise: variant.pricing.sellingPricePaise,
                    imageSrc: imgSrc,
                  })
                }
                aria-label={`${dict.product.add} ${productName}`}
                className="border-[var(--okmart-primary)] font-semibold text-[var(--okmart-primary)] hover:bg-[var(--okmart-primary)] hover:text-[var(--okmart-primary-fg)]"
              >
                {dict.product.add}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
