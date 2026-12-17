"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Button,
  ChevronRight,
  Info,
  Minus,
  Plus,
} from "@okmart/ui";
import { ProductGrid } from "@/components/catalog/product-grid";
import {
  FALLBACK_PRODUCT_IMAGE,
  buildProductGalleryImages,
  formatInrFromPaise,
  getLocalizedText,
  isVariantAvailable,
  resolveRequestedVariant,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Category, Product, Subcategory } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import {
  buildCartItemKey,
  useStorefrontStore,
} from "@/lib/state/storefront-store";
import { ProductImageGallery } from "./product-image-gallery";
import { ProductInfoAccordions } from "./product-info-accordions";
import { ProductPurchaseControls } from "./product-purchase-controls";
import { RecentlyViewedSection } from "./recently-viewed-section";

interface ProductDetailViewProps {
  product: Product;
  category?: Category;
  subcategory?: Subcategory;
  initialVariantId?: string;
  relatedProducts: Product[];
  allProductsById: Record<string, Product>;
  isDemoMode: boolean;
}

export function ProductDetailView({
  product,
  category,
  subcategory,
  initialVariantId,
  relatedProducts,
  allProductsById,
  isDemoMode,
}: ProductDetailViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const addDemoCartItem = useStorefrontStore((s) => s.addDemoCartItem);
  const incrementCartItem = useStorefrontStore((s) => s.incrementCartItem);
  const decrementCartItem = useStorefrontStore((s) => s.decrementCartItem);
  const recordRecentlyViewed = useStorefrontStore(
    (s) => s.recordRecentlyViewed,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  React.useEffect(() => {
    if (hydrated) {
      recordRecentlyViewed(product.id);
    }
  }, [hydrated, product.id, recordRecentlyViewed]);

  const initialResolution = resolveRequestedVariant(product, initialVariantId);
  const [selectedVariantId, setSelectedVariantId] = React.useState(
    initialResolution.variant?.id ?? product.defaultVariantId,
  );

  const activeResolution = resolveRequestedVariant(product, selectedVariantId);
  const selectedVariant = activeResolution.variant;
  const wasInvalidVariantId =
    initialResolution.wasInvalidVariantId &&
    selectedVariant?.id ===
      (initialResolution.variant?.id ?? product.defaultVariantId);

  const galleryImages = buildProductGalleryImages(product, selectedVariant);
  const productName = getLocalizedText(product.name, locale);
  const canonicalPath = `/product/${product.slug}`;

  const handleSelectVariant = (variantId: string) => {
    const check = resolveRequestedVariant(product, variantId);
    if (!check.variant || check.wasInvalidVariantId) return;
    setSelectedVariantId(check.variant.id);
    router.replace(
      `${pathname}?variant=${encodeURIComponent(check.variant.id)}`,
      {
        scroll: false,
      },
    );
  };

  const available = isVariantAvailable(selectedVariant);
  const cartKey = selectedVariant
    ? buildCartItemKey(product.id, selectedVariant.id)
    : product.id;
  const qty = hydrated ? (cartItems[cartKey]?.quantity ?? 0) : 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-5 pb-24 md:pb-8 lg:px-6 lg:py-6">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--okmart-muted-fg)]">
          <li>
            <Link
              href="/"
              className="inline-flex min-h-8 items-center rounded px-1 hover:text-[var(--okmart-primary)] hover:underline"
            >
              {dict.catalog.breadcrumbHome}
            </Link>
          </li>
          {category ? (
            <li className="flex items-center gap-1.5">
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <Link
                href={`/category/${category.slug}`}
                className="inline-flex min-h-8 items-center rounded px-1 hover:text-[var(--okmart-primary)] hover:underline"
              >
                {getLocalizedText(category.name, locale)}
              </Link>
            </li>
          ) : null}
          {category && subcategory ? (
            <li className="flex items-center gap-1.5">
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <Link
                href={`/category/${category.slug}?sub=${encodeURIComponent(subcategory.slug)}`}
                className="inline-flex min-h-8 items-center rounded px-1 hover:text-[var(--okmart-primary)] hover:underline"
              >
                {getLocalizedText(subcategory.name, locale)}
              </Link>
            </li>
          ) : null}
          <li className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span
              aria-current="page"
              className="font-medium text-[var(--okmart-fg)]"
            >
              {productName}
            </span>
          </li>
        </ol>
      </nav>

      {isDemoMode ? (
        <Alert variant="info">
          <Info className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{dict.home.demoNotice}</AlertDescription>
        </Alert>
      ) : null}

      {/* Main Two-Column Product Layout */}
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <ProductImageGallery
          key={`${product.id}-${selectedVariant?.id ?? "default"}`}
          images={galleryImages}
          productName={productName}
        />

        <ProductPurchaseControls
          product={product}
          selectedVariant={selectedVariant}
          wasInvalidVariantId={wasInvalidVariantId}
          onSelectVariant={handleSelectVariant}
          canonicalPath={canonicalPath}
          headingLevel="h1"
        />
      </div>

      {/* Product Information Accordions */}
      <ProductInfoAccordions
        details={product.details}
        attributes={product.attributes}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section
          aria-label={dict.productDetail.relatedHeading}
          className="space-y-4 border-t border-[var(--okmart-border)] pt-6"
        >
          <h2 className="text-lg font-bold text-[var(--okmart-fg)] sm:text-xl">
            {dict.productDetail.relatedHeading}
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      ) : null}

      {/* Recently Viewed Products */}
      <RecentlyViewedSection
        currentProductId={product.id}
        allProductsById={allProductsById}
        isDemoMode={isDemoMode}
      />

      {/* Mobile Sticky Purchase Bar above MobileBottomNav (56px) */}
      {selectedVariant ? (
        <div className="fixed inset-x-0 bottom-14 z-[var(--okmart-z-sticky)] border-t border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 px-4 py-2.5 backdrop-blur-sm md:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-[var(--okmart-muted-fg)]">
                {selectedVariant.unitText}
              </p>
              <p className="text-base font-bold text-[var(--okmart-fg)] tabular-nums">
                {formatInrFromPaise(selectedVariant.pricing.sellingPricePaise)}
              </p>
            </div>

            {!available ? (
              <Button size="sm" variant="outline" disabled className="min-h-11">
                {dict.product.outOfStock}
              </Button>
            ) : qty > 0 ? (
              <div
                role="group"
                aria-label={`${productName} mobile sticky quantity`}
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
                <span className="min-w-8 text-center text-sm font-bold tabular-nums">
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
            ) : (
              <Button
                type="button"
                variant="primary"
                className="min-h-11 min-w-36"
                onClick={() =>
                  addDemoCartItem({
                    productId: product.id,
                    variantId: selectedVariant.id,
                    slug: product.slug,
                    name: product.name,
                    unitText: selectedVariant.unitText,
                    sellingPricePaise:
                      selectedVariant.pricing.sellingPricePaise,
                    imageSrc: sanitizeImageSrc(
                      selectedVariant.image?.src ?? product.image.src,
                      FALLBACK_PRODUCT_IMAGE,
                    ),
                  })
                }
              >
                {dict.productDetail.addToCart}
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
