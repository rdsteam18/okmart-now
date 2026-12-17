"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Maximize2,
  cn,
} from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { ProductImage } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface ProductImageGalleryProps {
  images: ProductImage[];
  productName: string;
  compact?: boolean;
  allowFullscreen?: boolean;
}

export function ProductImageGallery({
  images,
  productName,
  compact = false,
  allowFullscreen = true,
}: ProductImageGalleryProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const safeImages =
    images.length > 0
      ? images
      : [
          {
            src: FALLBACK_PRODUCT_IMAGE,
            alt: { en: productName, hi: productName },
            width: 320,
            height: 320,
          },
        ];

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [brokenSrcs, setBrokenSrcs] = React.useState<Record<string, boolean>>(
    {},
  );
  const [fullscreenOpen, setFullscreenOpen] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const currentIndex = activeIndex < safeImages.length ? activeIndex : 0;
  const activeImg = safeImages[currentIndex]!;
  const hasMultiple = safeImages.length > 1;

  const getDisplaySrc = (img: ProductImage) =>
    brokenSrcs[img.src] ? FALLBACK_PRODUCT_IMAGE : sanitizeImageSrc(img.src);

  const goPrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? safeImages.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev >= safeImages.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!hasMultiple) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const galleryContent = (
    <div className="space-y-3" onKeyDown={handleKeyDown}>
      <div
        className={cn(
          "relative overflow-hidden rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)]",
          compact
            ? "aspect-square max-h-72 mx-auto w-full max-w-72"
            : "aspect-square w-full",
        )}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (!hasMultiple || touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(diff) > 36) {
            if (diff < 0) goNext();
            else goPrev();
          }
        }}
      >
        <Image
          src={getDisplaySrc(activeImg)}
          alt={getLocalizedText(activeImg.alt, locale, productName)}
          width={activeImg.width || 480}
          height={activeImg.height || 480}
          sizes={compact ? "288px" : "(max-width: 1024px) 100vw, 480px"}
          priority={!compact}
          onError={() =>
            setBrokenSrcs((prev) => ({ ...prev, [activeImg.src]: true }))
          }
          className="h-full w-full object-contain p-4"
        />

        {allowFullscreen ? (
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={dict.productDetail.galleryFullscreen}
              className="absolute right-2.5 top-2.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] hover:bg-[var(--okmart-muted)] sm:h-10 sm:w-10"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </DialogTrigger>
        ) : null}

        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={dict.productDetail.galleryPrev}
              className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] hover:bg-[var(--okmart-muted)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={dict.productDetail.galleryNext}
              className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)]/95 text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] hover:bg-[var(--okmart-muted)]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {hasMultiple ? (
        <div
          role="group"
          aria-label={productName}
          className="flex flex-wrap gap-2"
        >
          {safeImages.map((img, idx) => {
            const selected = idx === currentIndex;
            return (
              <button
                key={`${img.src}-${idx}`}
                type="button"
                aria-pressed={selected}
                aria-label={`${dict.productDetail.galleryThumbnailPrefix} ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "h-16 w-16 cursor-pointer overflow-hidden rounded-[var(--okmart-radius-sm)] border-2 bg-[var(--okmart-muted)] p-1 transition-colors",
                  selected
                    ? "border-[var(--okmart-primary)]"
                    : "border-[var(--okmart-border)] hover:border-[var(--okmart-primary)]/60",
                )}
              >
                <Image
                  src={getDisplaySrc(img)}
                  alt=""
                  width={64}
                  height={64}
                  onError={() =>
                    setBrokenSrcs((prev) => ({ ...prev, [img.src]: true }))
                  }
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );

  if (!allowFullscreen) {
    return galleryContent;
  }

  return (
    <Dialog open={fullscreenOpen} onOpenChange={setFullscreenOpen}>
      {galleryContent}
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{productName}</DialogTitle>
          <DialogDescription>
            {dict.productDetail.galleryZoomTitle}
          </DialogDescription>
        </DialogHeader>
        <div className="relative aspect-square max-h-[65vh] w-full overflow-hidden rounded-[var(--okmart-radius)] bg-[var(--okmart-muted)]">
          <Image
            src={getDisplaySrc(activeImg)}
            alt={getLocalizedText(activeImg.alt, locale, productName)}
            width={640}
            height={640}
            className="h-full w-full object-contain p-4"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
