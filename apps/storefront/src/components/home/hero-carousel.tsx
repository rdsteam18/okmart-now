"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Badge,
  Button,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  cn,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type { HeroBannerConfig } from "@/lib/homepage/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface HeroCarouselProps {
  banners: HeroBannerConfig[];
  autoplayMs: number;
}

export function HeroCarousel({ banners, autoplayMs }: HeroCarouselProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const count = banners.length;

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  React.useEffect(() => {
    if (count <= 1 || isPaused || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(goNext, autoplayMs);
    return () => window.clearInterval(timer);
  }, [count, isPaused, prefersReducedMotion, autoplayMs, goNext]);

  if (count === 0) {
    return null;
  }

  const current = banners[activeIndex] ?? banners[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Storefront promotions"
      onKeyDown={handleKeyDown}
      className="relative overflow-hidden rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] shadow-[var(--okmart-shadow-sm)]"
    >
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) >= 40) {
            if (delta < 0) goNext();
            else goPrev();
          }
        }}
        className="relative h-[212px] w-full sm:h-[246px] lg:h-[274px]"
      >
        {/* Desktop banner */}
        <Image
          src={current.desktopImage.src}
          alt={getLocalizedText(
            current.desktopImage.alt,
            locale,
            getLocalizedText(current.title, locale),
          )}
          width={current.desktopImage.width || 1200}
          height={current.desktopImage.height || 420}
          sizes="(max-width: 640px) 100vw, 1280px"
          priority={activeIndex === 0}
          loading={activeIndex === 0 ? undefined : "lazy"}
          className="hidden h-full w-full object-cover sm:block"
        />

        {/* Mobile banner */}
        <Image
          src={current.mobileImage.src}
          alt={getLocalizedText(
            current.mobileImage.alt,
            locale,
            getLocalizedText(current.title, locale),
          )}
          width={current.mobileImage.width || 760}
          height={current.mobileImage.height || 420}
          sizes="100vw"
          priority={activeIndex === 0}
          loading={activeIndex === 0 ? undefined : "lazy"}
          className="block h-full w-full object-cover sm:hidden"
        />

        {/* Accessible readable overlay card */}
        <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#042c22] via-[#053c2c] via-70% to-[#065f46]/50 p-4 sm:p-8 lg:p-10">
          <div className="max-w-[78%] md:max-w-[51%] space-y-2.5 text-white sm:space-y-3">
            {current.badge ? (
              <Badge variant="secondary">
                {getLocalizedText(current.badge, locale)}
              </Badge>
            ) : null}
            <h2 className="text-2xl font-extrabold leading-[1.05] tracking-tight sm:text-3xl lg:text-5xl">
              {getLocalizedText(current.title, locale)}
            </h2>
            <p className="line-clamp-2 text-xs text-white sm:text-sm">
              {getLocalizedText(current.subtitle, locale)}
            </p>
            {current.ctaHref && current.ctaLabel ? (
              <div className="pt-1">
                <Button asChild variant="secondary" size="sm">
                  <Link href={current.ctaHref}>
                    {getLocalizedText(current.ctaLabel, locale)}
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {count > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2 py-0.5 sm:px-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrev}
              aria-label={dict.home.prevSlide}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={dict.home.nextSlide}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Banner slides"
            className="flex items-center gap-1.5"
          >
            {banners.map((banner, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={banner.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`${dict.home.slideIndicatorPrefix} ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "inline-flex h-11 min-w-8 cursor-pointer items-center justify-center rounded-full px-1 sm:h-8",
                  )}
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-all",
                      selected
                        ? "w-6 bg-[var(--okmart-primary)]"
                        : "w-2 bg-[var(--okmart-border)]",
                    )}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-pressed={isPaused}
            aria-label={
              isPaused ? dict.home.playCarousel : dict.home.pauseCarousel
            }
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)] sm:h-9 sm:w-9"
          >
            {isPaused || prefersReducedMotion ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      ) : null}
    </section>
  );
}
