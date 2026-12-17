"use client";

import Link from "next/link";
import { Button, EmptyState, PackageOpen } from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type { PopularSearchPreset } from "@/lib/data/demo-catalog";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CatalogEmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  suggestedSearches?: PopularSearchPreset[];
}

export function CatalogEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  suggestedSearches,
}: CatalogEmptyStateProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <EmptyState
      icon={<PackageOpen className="h-7 w-7" aria-hidden="true" />}
      title={title}
      description={description}
      action={
        <div className="flex flex-col items-center gap-3">
          {actionLabel && onAction ? (
            <Button type="button" variant="outline" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : actionLabel && actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-4 text-sm font-semibold text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]"
            >
              {actionLabel}
            </Link>
          ) : null}

          {suggestedSearches && suggestedSearches.length > 0 ? (
            <div className="space-y-2 pt-1 text-center">
              <p className="text-xs font-medium text-[var(--okmart-muted-fg)]">
                {dict.catalog.suggestedSearchesHeading}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestedSearches.map((preset) => (
                  <Link
                    key={preset.query}
                    href={`/search?q=${encodeURIComponent(preset.query)}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3.5 text-xs font-medium text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)] hover:text-[var(--okmart-primary)]"
                  >
                    {getLocalizedText(preset.label, locale, preset.query)}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      }
    />
  );
}
