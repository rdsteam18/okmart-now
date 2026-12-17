"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ShieldCheck,
  Store,
  Tag,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type {
  HeroBannerConfig,
  HomepageSectionConfig,
  MerchantBenefitConfig,
} from "@/lib/homepage/types";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export function PromoBannerSection({ banner }: { banner: HeroBannerConfig }) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";

  return (
    <section
      aria-label={getLocalizedText(banner.title, locale)}
      className="relative overflow-hidden rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)]"
    >
      <div className="grid items-center gap-4 p-5 sm:grid-cols-[1.5fr_1fr] sm:p-6">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--okmart-fg)] sm:text-xl">
            {getLocalizedText(banner.title, locale)}
          </h2>
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            {getLocalizedText(banner.subtitle, locale)}
          </p>
          {banner.ctaHref && banner.ctaLabel ? (
            <div className="pt-1">
              <Button asChild size="sm">
                <Link href={banner.ctaHref}>
                  {getLocalizedText(banner.ctaLabel, locale)}
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
        <div className="aspect-[16/7] overflow-hidden rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-muted)]">
          <Image
            src={banner.desktopImage.src}
            alt={getLocalizedText(banner.desktopImage.alt, locale)}
            width={banner.desktopImage.width || 1200}
            height={banner.desktopImage.height || 420}
            sizes="(max-width: 640px) 100vw, 480px"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}

const BENEFIT_ICONS = {
  store: Store,
  shield: ShieldCheck,
  tag: Tag,
} as const;

export function MerchantBenefitsSection({
  section,
  benefits,
}: {
  section: HomepageSectionConfig;
  benefits: MerchantBenefitConfig[];
}) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";

  const visible = benefits.slice(0, section.itemLimit);
  if (visible.length === 0) return null;

  return (
    <section aria-labelledby={`heading-${section.id}`} className="space-y-4">
      <h2
        id={`heading-${section.id}`}
        className="text-lg font-bold tracking-tight text-[var(--okmart-fg)] sm:text-xl"
      >
        {getLocalizedText(section.title, locale)}
      </h2>

      <div className="grid gap-3 sm:grid-cols-3">
        {visible.map((benefit) => {
          const BenefitIcon = BENEFIT_ICONS[benefit.icon] ?? Store;
          return (
            <Card key={benefit.id} className="bg-[var(--okmart-surface)]">
              <CardHeader className="pb-2">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]">
                  <BenefitIcon className="h-4 w-4" aria-hidden="true" />
                </div>
                <CardTitle className="text-base">
                  {getLocalizedText(benefit.title, locale)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs leading-relaxed text-[var(--okmart-muted-fg)]">
                  {getLocalizedText(benefit.description, locale)}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
