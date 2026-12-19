"use client";
import { useFeatures } from "@okmart/ui/features";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Heart,
  Minus,
  Plus,
  Share2,
  Trash2,
  cn,
} from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  calculateDiscountPercent,
  calculateSavingsPaise,
  calculateUnitPriceDisplay,
  calculateWeightedEstimatedPricePaise,
  formatInrFromPaise,
  formatWeightLabel,
  getLocalizedText,
  isVariantAvailable,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import {
  buildCartItemKey,
  useStorefrontStore,
} from "@/lib/state/storefront-store";
import { VariantSelector } from "./variant-selector";
import { WeightedQuantitySelector } from "./weighted-quantity-selector";

interface ProductPurchaseControlsProps {
  product: Product;
  selectedVariant: ProductVariant | undefined;
  wasInvalidVariantId?: boolean;
  onSelectVariant: (variantId: string) => void;
  showShareButton?: boolean;
  canonicalPath?: string;
  headingLevel?: "h1" | "h2";
}

export function ProductPurchaseControls({
  product,
  selectedVariant,
  wasInvalidVariantId = false,
  onSelectVariant,
  showShareButton = true,
  canonicalPath,
  headingLevel = "h1",
}: ProductPurchaseControlsProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const wishlistIds = useStorefrontStore((s) => s.wishlistIds);
  const addDemoCartItem = useStorefrontStore((s) => s.addDemoCartItem);
  const incrementCartItem = useStorefrontStore((s) => s.incrementCartItem);
  const decrementCartItem = useStorefrontStore((s) => s.decrementCartItem);
  const removeCartItem = useStorefrontStore((s) => s.removeCartItem);
  const toggleWishlistItem = useStorefrontStore((s) => s.toggleWishlistItem);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [shareStatus, setShareStatus] = React.useState<string | null>(null);
  const isWeighted =
    product.saleType === "weighted" && Boolean(product.weightConfig);
  const [requestedGrams, setRequestedGrams] = React.useState<number>(
    () => product.weightConfig?.defaultGrams ?? 500,
  );

  const productName = getLocalizedText(product.name, locale);
  const available = isVariantAvailable(selectedVariant);
  const stockStatus =
    selectedVariant?.availability.stockStatus ?? "out_of_stock";

  const sellingPricePaise = selectedVariant?.pricing.sellingPricePaise ?? 0;
  const mrpPaise = selectedVariant?.pricing.mrpPaise;
  const discountPct = calculateDiscountPercent(sellingPricePaise, mrpPaise);
  const savingsPaise = calculateSavingsPaise(sellingPricePaise, mrpPaise);
  const unitRate = selectedVariant
    ? calculateUnitPriceDisplay(sellingPricePaise, selectedVariant.unitText)
    : null;

  const cartKey = selectedVariant
    ? buildCartItemKey(product.id, selectedVariant.id)
    : product.id;
  const qty = hydrated ? (cartItems[cartKey]?.quantity ?? 0) : 0;
  const wishlisted = hydrated ? wishlistIds.includes(product.id) : false;

  const handleAdd = () => {
    if (!flags.orders || !selectedVariant || !available) return;
    const weightedEstimate =
      isWeighted && product.weightConfig
        ? calculateWeightedEstimatedPricePaise(
            selectedVariant.pricing.sellingPricePaise,
            product.weightConfig.unitGrams,
            requestedGrams,
          )
        : null;

    addDemoCartItem({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      unitText:
        isWeighted && product.weightConfig
          ? formatWeightLabel(requestedGrams)
          : selectedVariant.unitText,
      sellingPricePaise:
        weightedEstimate ?? selectedVariant.pricing.sellingPricePaise,
      imageSrc: sanitizeImageSrc(
        selectedVariant.image?.src ?? product.image.src,
        FALLBACK_PRODUCT_IMAGE,
      ),
      requestedGrams: isWeighted ? requestedGrams : undefined,
      estimatedTotalPaise: weightedEstimate ?? undefined,
    });
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = canonicalPath
      ? `${window.location.origin}${canonicalPath}`
      : window.location.href;

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: productName,
          url,
        });
        return;
      }
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(url);
        setShareStatus(dict.productDetail.linkCopied);
        return;
      }
      setShareStatus(dict.productDetail.shareUnavailable);
    } catch {
      setShareStatus(dict.productDetail.shareUnavailable);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/brand/${product.brandSlug}`}
            className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-primary)] hover:underline"
          >
            {product.brandName}
          </Link>
          {stockStatus === "out_of_stock" ? (
            <Badge variant="outline">{dict.productDetail.outOfStock}</Badge>
          ) : stockStatus === "low_stock" ? (
            <Badge variant="secondary">{dict.productDetail.lowStock}</Badge>
          ) : (
            <Badge variant="default">{dict.productDetail.inStock}</Badge>
          )}
        </div>

        {headingLevel === "h1" ? (
          <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
            {productName}
          </h1>
        ) : (
          <h2 className="text-xl font-bold tracking-tight text-[var(--okmart-fg)]">
            {productName}
          </h2>
        )}

        {selectedVariant ? (
          <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
            <span>{selectedVariant.unitText}</span>
            {selectedVariant.sku ? (
              <span className="ml-2">
                · {dict.productDetail.variantSkuLabel}: {selectedVariant.sku}
              </span>
            ) : null}
            {selectedVariant.barcode ? (
              <span className="ml-2">
                · {dict.productDetail.barcodeLabel}: {selectedVariant.barcode}
              </span>
            ) : null}
          </p>
        ) : null}
      </div>

      {wasInvalidVariantId ? (
        <Alert variant="warning">
          <AlertDescription>
            {dict.productDetail.invalidVariantNotice}
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Pricing */}
      <div className="space-y-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="text-2xl font-bold text-[var(--okmart-fg)] tabular-nums">
            {formatInrFromPaise(sellingPricePaise)}
          </span>
          {discountPct && mrpPaise ? (
            <>
              <span className="text-sm text-[var(--okmart-muted-fg)] line-through tabular-nums">
                {dict.productDetail.mrpLabel} {formatInrFromPaise(mrpPaise)}
              </span>
              <Badge variant="default" className="tabular-nums">
                {discountPct}% {dict.product.offSuffix}
              </Badge>
            </>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--okmart-muted-fg)] tabular-nums">
          {savingsPaise ? (
            <span className="font-semibold text-[var(--okmart-primary)]">
              {dict.productDetail.savePrefix} {formatInrFromPaise(savingsPaise)}
            </span>
          ) : null}
          {unitRate ? (
            <span>
              {dict.productDetail.unitPriceLabel}: {unitRate}
            </span>
          ) : null}
        </div>
        <p className="text-[11px] text-[var(--okmart-muted-fg)]">
          {dict.productDetail.pricingDemoNote}
        </p>
      </div>

      {/* Variants */}
      {selectedVariant ? (
        <VariantSelector
          variants={product.variants}
          selectedVariantId={selectedVariant.id}
          onSelect={onSelectVariant}
        />
      ) : null}

      {/* Weighted selection */}
      {isWeighted && product.weightConfig && selectedVariant ? (
        <WeightedQuantitySelector
          config={product.weightConfig}
          basePricePaise={selectedVariant.pricing.sellingPricePaise}
          requestedGrams={requestedGrams}
          disabled={!available}
          onChangeGrams={setRequestedGrams}
        />
      ) : null}

      {/* Purchase & Secondary Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!flags.orders ? null : !available || !selectedVariant ? (
          <Button
            type="button"
            disabled
            variant="outline"
            className="min-h-11 flex-1 sm:flex-initial sm:min-w-44"
          >
            {dict.productDetail.unavailableVariant}
          </Button>
        ) : qty > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={`${productName} quantity`}
              className="inline-flex min-h-11 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
            >
              <button
                type="button"
                onClick={() => decrementCartItem(cartKey)}
                aria-label={`${dict.product.decreaseQty}: ${productName}`}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-[var(--okmart-radius)] hover:opacity-85"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="min-w-10 text-center text-sm font-bold tabular-nums"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => incrementCartItem(cartKey)}
                aria-label={`${dict.product.increaseQty}: ${productName}`}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-[var(--okmart-radius)] hover:opacity-85"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeCartItem(cartKey)}
              aria-label={`${dict.productDetail.removeFromCart}: ${productName}`}
              className="min-h-11 text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-error)]"
            >
              <Trash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>{dict.productDetail.removeFromCart}</span>
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="primary"
            onClick={handleAdd}
            className="min-h-11 flex-1 sm:flex-initial sm:min-w-44"
          >
            {dict.productDetail.addToCart}
          </Button>
        )}

        {flags.wishlist && (
          <Button
            type="button"
            variant="outline"
            aria-pressed={wishlisted}
            onClick={() => toggleWishlistItem(product.id)}
            aria-label={
              wishlisted
                ? `${dict.product.wishlistRemove}: ${productName}`
                : `${dict.product.wishlistAdd}: ${productName}`
            }
            className="min-h-11 gap-1.5"
          >
            <Heart
              className={cn(
                "h-4 w-4",
                wishlisted && "fill-current text-[var(--okmart-error)]",
              )}
              aria-hidden="true"
            />
            <span className="sr-only sm:not-sr-only">
              {wishlisted
                ? dict.product.wishlistRemove
                : dict.product.wishlistAdd}
            </span>
          </Button>
        )}

        {showShareButton ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleShare}
            aria-label={dict.productDetail.shareButton}
            className="min-h-11 gap-1.5"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{dict.productDetail.shareButton}</span>
          </Button>
        ) : null}
      </div>

      {shareStatus ? (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-[var(--okmart-primary)]"
        >
          {shareStatus}
        </p>
      ) : null}
    </div>
  );
}
