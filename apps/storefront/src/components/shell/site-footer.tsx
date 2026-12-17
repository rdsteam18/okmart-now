"use client";

import Link from "next/link";
import { Separator, Store } from "@okmart/ui";
import type { StorefrontShellConfig } from "@/lib/config/storefront-config";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface SiteFooterProps {
  config: StorefrontShellConfig;
}

export function SiteFooter({ config }: SiteFooterProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  const hasContact = Boolean(
    config.contact.supportEmail ||
    config.contact.supportPhone ||
    config.contact.cityLabel,
  );
  const hasSocials = config.socialLinks.length > 0;

  return (
    <footer className="border-t border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-sm text-[var(--okmart-fg)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-bold"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]">
                <Store className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{config.storeName}</span>
            </Link>
            <p className="text-xs leading-relaxed text-[var(--okmart-muted-fg)]">
              {config.aboutSummary}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
              {dict.footer.supportHeading}
            </h2>
            <ul className="space-y-2">
              {config.footerSupportLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-8 items-center text-sm text-[var(--okmart-fg)] hover:text-[var(--okmart-primary)] hover:underline"
                  >
                    {dict.footer.links[item.id]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
              {dict.footer.legalHeading}
            </h2>
            <ul className="space-y-2">
              {config.footerLegalLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-8 items-center text-sm text-[var(--okmart-fg)] hover:text-[var(--okmart-primary)] hover:underline"
                  >
                    {dict.footer.links[item.id]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--okmart-muted-fg)]">
              {dict.footer.contactHeading}
            </h2>
            {hasContact ? (
              <ul className="space-y-1.5 text-xs text-[var(--okmart-muted-fg)]">
                {config.contact.cityLabel ? (
                  <li>{config.contact.cityLabel}</li>
                ) : null}
                {config.contact.supportEmail ? (
                  <li>{config.contact.supportEmail}</li>
                ) : null}
                {config.contact.supportPhone ? (
                  <li>{config.contact.supportPhone}</li>
                ) : null}
              </ul>
            ) : (
              <p className="text-xs text-[var(--okmart-muted-fg)]">
                {dict.footer.unavailableContactNote}
              </p>
            )}

            {hasSocials ? (
              <ul className="flex flex-wrap gap-3 pt-1 text-xs font-medium">
                {config.socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="underline hover:text-[var(--okmart-primary)]"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col gap-2 text-xs text-[var(--okmart-muted-fg)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2026 {config.copyrightOwner}. Proprietary — All rights
            reserved.
          </p>
          <p>{dict.brandTagline}</p>
        </div>
      </div>
    </footer>
  );
}
