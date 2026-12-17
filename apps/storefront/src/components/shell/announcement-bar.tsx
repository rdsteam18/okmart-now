"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, X } from "@okmart/ui";
import type { StorefrontAnnouncementConfig } from "@/lib/config/storefront-config";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface AnnouncementBarProps {
  announcement: StorefrontAnnouncementConfig;
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const language = useStorefrontStore((s) => s.language);
  const dismissedId = useStorefrontStore((s) => s.dismissedAnnouncementId);
  const dismissAnnouncement = useStorefrontStore((s) => s.dismissAnnouncement);
  const dict = getStorefrontDictionary(language);

  if (!announcement.enabled || dismissedId === announcement.id) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Store announcement"
      className="border-b border-[var(--okmart-border)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 text-xs sm:px-6 sm:text-sm">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <p className="min-w-0 leading-snug">{announcement.message}</p>
          {announcement.href && announcement.ctaLabel ? (
            <Link
              href={announcement.href}
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-90"
            >
              <span>{announcement.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        {announcement.dismissible ? (
          <button
            type="button"
            onClick={() => dismissAnnouncement(announcement.id)}
            aria-label={dict.announcementDismiss}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--okmart-primary-fg)] sm:h-8 sm:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
