"use client";

import * as React from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@okmart/ui";
import {
  buildProductGalleryImages,
  getLocalizedText,
  resolveRequestedVariant,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { ProductImageGallery } from "./product-image-gallery";
import { ProductPurchaseControls } from "./product-purchase-controls";

function subscribeDesktopMedia(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsDesktopSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(min-width: 768px)").matches;
}

function QuickViewBody({
  product,
  onNavigateAway,
}: {
  product: Product;
  onNavigateAway: () => void;
}) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [selectedVariantId, setSelectedVariantId] = React.useState(
    product.defaultVariantId,
  );
  const { variant: selectedVariant } = resolveRequestedVariant(
    product,
    selectedVariantId,
  );
  const galleryImages = buildProductGalleryImages(product, selectedVariant);
  const productName = getLocalizedText(product.name, locale);
  const detailsHref = selectedVariant
    ? `/product/${product.slug}?variant=${encodeURIComponent(selectedVariant.id)}`
    : `/product/${product.slug}`;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <ProductImageGallery
          key={`${product.id}-${selectedVariant?.id ?? "default"}`}
          images={galleryImages}
          productName={productName}
          compact
          allowFullscreen={false}
        />
      </div>

      <div className="space-y-4">
        <ProductPurchaseControls
          product={product}
          selectedVariant={selectedVariant}
          onSelectVariant={setSelectedVariantId}
          showShareButton={false}
          headingLevel="h2"
        />

        <div className="border-t border-[var(--okmart-border)] pt-3">
          <Link
            href={detailsHref}
            onClick={onNavigateAway}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--okmart-primary)] hover:underline"
          >
            {dict.productDetail.viewFullDetails} →
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ProductQuickView() {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const quickViewProduct = useStorefrontStore((s) => s.quickViewProduct);
  const closeQuickView = useStorefrontStore((s) => s.closeQuickView);

  const isDesktop = React.useSyncExternalStore(
    subscribeDesktopMedia,
    getIsDesktopSnapshot,
    () => true,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);
  const open = Boolean(quickViewProduct);

  if (!quickViewProduct) return null;

  const productName = getLocalizedText(quickViewProduct.name, locale);

  if (isDesktop) {
    return (
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) closeQuickView();
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dict.productDetail.quickViewTitle}: {productName}
            </DialogTitle>
            <DialogDescription>
              {dict.productDetail.quickViewDescription}
            </DialogDescription>
          </DialogHeader>
          <QuickViewBody
            key={quickViewProduct.id}
            product={quickViewProduct}
            onNavigateAway={closeQuickView}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closeQuickView();
      }}
    >
      <SheetContent
        side="bottom"
        className="max-h-[85vh] overflow-y-auto rounded-t-[var(--okmart-radius)] pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <SheetHeader>
          <SheetTitle>
            {dict.productDetail.quickViewTitle}: {productName}
          </SheetTitle>
          <SheetDescription>
            {dict.productDetail.quickViewDescription}
          </SheetDescription>
        </SheetHeader>
        <QuickViewBody
          key={quickViewProduct.id}
          product={quickViewProduct}
          onNavigateAway={closeQuickView}
        />
      </SheetContent>
    </Sheet>
  );
}
