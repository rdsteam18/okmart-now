"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  ChevronRight,
  Info,
  cn,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type { LocalizedText } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export interface CatalogBreadcrumbItem {
  label: string | LocalizedText;
  href?: string;
}

interface CatalogLayoutProps {
  title: string | LocalizedText;
  subtitle?: string | LocalizedText;
  badgeText?: string | LocalizedText;
  breadcrumbs: CatalogBreadcrumbItem[];
  isDemoMode: boolean;
  sidebar?: React.ReactNode;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function CatalogLayout({
  title,
  subtitle,
  badgeText,
  breadcrumbs,
  isDemoMode,
  sidebar,
  headerExtra,
  children,
  className,
}: CatalogLayoutProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const resolveLabel = (val: string | LocalizedText) =>
    typeof val === "string" ? val : getLocalizedText(val, locale);

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl space-y-5 px-4 py-5 lg:px-6 lg:py-6",
        className,
      )}
    >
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
          {breadcrumbs.map((crumb, index) => {
            const label = resolveLabel(crumb.label);
            const isLast = index === breadcrumbs.length - 1;
            return (
              <li
                key={`${label}-${index}`}
                className="flex items-center gap-1.5"
              >
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="inline-flex min-h-8 items-center rounded px-1 hover:text-[var(--okmart-primary)] hover:underline"
                  >
                    {label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className="font-medium text-[var(--okmart-fg)]"
                  >
                    {label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <header className="flex flex-col gap-3 border-b border-[var(--okmart-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          {badgeText || isDemoMode ? (
            <div className="flex flex-wrap items-center gap-2">
              {badgeText ? (
                <Badge variant="default">{resolveLabel(badgeText)}</Badge>
              ) : null}
              {isDemoMode ? (
                <Badge variant="outline">{dict.home.demoBadge}</Badge>
              ) : null}
            </div>
          ) : null}
          <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
            {resolveLabel(title)}
          </h1>
          {subtitle ? (
            <p className="max-w-2xl text-sm text-[var(--okmart-muted-fg)]">
              {resolveLabel(subtitle)}
            </p>
          ) : null}
        </div>
        {headerExtra ? <div className="shrink-0">{headerExtra}</div> : null}
      </header>

      {isDemoMode ? (
        <Alert variant="info">
          <Info className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{dict.home.demoNotice}</AlertDescription>
        </Alert>
      ) : null}

      {sidebar ? (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {sidebar}
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      ) : (
        <div className="min-w-0">{children}</div>
      )}
    </div>
  );
}
