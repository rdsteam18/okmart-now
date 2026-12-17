"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Heart,
  ShoppingCart,
  Trash2,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import {
  FALLBACK_PRODUCT_IMAGE,
  calculateDiscountPercent,
  formatInrFromPaise,
  getActiveVariant,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import { isProductAvailable } from "@/lib/catalog/query";
import type { Product } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface WishlistViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  productsById: Record<string, Product>;
}

export function WishlistView({
  authConfig,
  isDemoMode,
  productsById,
}: WishlistViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const toggleWishlistItem = useStorefrontStore((s) => s.toggleWishlistItem);
  const addDemoCartItem = useStorefrontStore((s) => s.addDemoCartItem);
  const openQuickView = useStorefrontStore((s) => s.openQuickView);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const activeIds = hydrated ? wishlistIds : [];

  return (
    <AccountShell
      title={dict.wishlist.pageTitle}
      subtitle={dict.wishlist.pageSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      allowGuestOverview
    >
      <Alert variant="info">
        <AlertDescription>{dict.wishlist.guestSyncNote}</AlertDescription>
      </Alert>

      {activeIds.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-5 w-5" aria-hidden="true" />}
          title={dict.wishlist.emptyTitle}
          description={dict.wishlist.emptyDescription}
          action={
            <Button asChild variant="primary" className="min-h-11">
              <Link href="/">{dict.cart.continueShopping}</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeIds.map((productId) => {
            const product = isDemoMode ? productsById[productId] : undefined;
            const variant = product ? getActiveVariant(product) : undefined;
            if (!product || product.visible === false || !variant) {
              return (
                <Card key={productId}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 text-xs">
                    <div className="space-y-1">
                      <Badge variant="outline">
                        {dict.wishlist.unavailableLabel}
                      </Badge>
                      <p className="font-semibold text-[var(--okmart-fg)]">
                        {productId}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleWishlistItem(productId)}
                      className="min-h-10 text-xs text-[var(--okmart-error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.wishlist.removeButton}
                    </Button>
                  </CardContent>
                </Card>
              );
            }

            const available =
              isProductAvailable(product) && variant.availability.inStock;
            const discountPct = calculateDiscountPercent(
              variant.pricing.sellingPricePaise,
              variant.pricing.mrpPaise,
            );
            const name = getLocalizedText(product.name, locale);
            const hasMultipleVariants = product.variants.length > 1;

            return (
              <Card key={product.id}>
                <CardContent className="flex h-full flex-col justify-between gap-3 p-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <Link
                        href={`/product/${product.slug}`}
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)]"
                      >
                        <Image
                          src={sanitizeImageSrc(
                            product.image.src,
                            FALLBACK_PRODUCT_IMAGE,
                          )}
                          alt={name}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1">
                        <Link
                          href={`/product/${product.slug}`}
                          className="line-clamp-2 text-sm font-bold text-[var(--okmart-fg)] hover:text-[var(--okmart-primary)] hover:underline"
                        >
                          {name}
                        </Link>
                        <p className="text-xs text-[var(--okmart-muted-fg)]">
                          {variant.unitText}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                          <span className="text-sm font-bold text-[var(--okmart-fg)]">
                            {formatInrFromPaise(
                              variant.pricing.sellingPricePaise,
                            )}
                          </span>
                          {variant.pricing.mrpPaise && discountPct ? (
                            <>
                              <span className="text-xs text-[var(--okmart-muted-fg)] line-through">
                                {formatInrFromPaise(variant.pricing.mrpPaise)}
                              </span>
                              <Badge
                                variant="secondary"
                                className="text-[10px]"
                              >
                                {discountPct}% {dict.product.offSuffix}
                              </Badge>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--okmart-border)] pt-3">
                    {!available ? (
                      <Badge variant="outline" className="text-xs">
                        {dict.product.outOfStock}
                      </Badge>
                    ) : hasMultipleVariants ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openQuickView(product)}
                        className="min-h-10 flex-1 text-xs"
                      >
                        {dict.wishlist.selectVariantPrompt}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          addDemoCartItem({
                            productId: product.id,
                            variantId: variant.id,
                            slug: product.slug,
                            name: product.name,
                            unitText: variant.unitText,
                            sellingPricePaise:
                              variant.pricing.sellingPricePaise,
                            imageSrc: variant.image?.src ?? product.image.src,
                          })
                        }
                        className="min-h-10 flex-1 text-xs"
                      >
                        <ShoppingCart
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        {dict.wishlist.moveToCartButton}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`${dict.wishlist.removeButton}: ${name}`}
                      onClick={() => toggleWishlistItem(product.id)}
                      className="min-h-10 text-xs text-[var(--okmart-error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.wishlist.removeButton}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AccountShell>
  );
}
