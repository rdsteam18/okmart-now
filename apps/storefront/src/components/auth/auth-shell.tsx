"use client";

import * as React from "react";
import Link from "next/link";
import { Alert, AlertDescription, Badge, Button, Lock } from "@okmart/ui";
import { sanitizeReturnDestination } from "@/lib/auth/validation";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  rawReturnTo?: string;
  reason?: string;
  children: React.ReactNode;
}

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function AuthShell({
  title,
  subtitle,
  authConfig,
  isDemoMode,
  rawReturnTo,
  reason,
  children,
}: AuthShellProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const isOnline = React.useSyncExternalStore(
    subscribeOnline,
    () => (typeof navigator === "undefined" ? true : navigator.onLine),
    () => true,
  );

  const safeReturnTo = sanitizeReturnDestination(rawReturnTo, "/account");

  return (
    <div className="mx-auto w-full max-w-md space-y-4 px-4 py-6 pb-24 md:py-10 md:pb-12">
      <div className="space-y-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--okmart-accent)] text-[var(--okmart-primary)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          {isDemoMode ? (
            <Badge variant="default">{dict.home.demoBadge}</Badge>
          ) : null}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)]">
          {title}
        </h1>
        <p className="text-sm text-[var(--okmart-muted-fg)]">
          {subtitle ?? dict.auth.subtitle}
        </p>
      </div>

      {isDemoMode && authConfig.isDemoConfig ? (
        <Alert variant="info">
          <AlertDescription>{dict.auth.demoBanner}</AlertDescription>
        </Alert>
      ) : null}

      {reason === "session_expired" ? (
        <Alert variant="warning">
          <AlertDescription>{dict.auth.sessionExpiredNotice}</AlertDescription>
        </Alert>
      ) : null}

      {!isOnline ? (
        <Alert variant="warning">
          <AlertDescription>{dict.auth.offlineNotice}</AlertDescription>
        </Alert>
      ) : null}

      {rawReturnTo && safeReturnTo !== "/account" ? (
        <p className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] px-3 py-2 text-center text-xs text-[var(--okmart-muted-fg)]">
          {dict.auth.returnDestinationPrefix}{" "}
          <span className="font-semibold text-[var(--okmart-fg)]">
            {safeReturnTo}
          </span>
        </p>
      ) : null}

      <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)] sm:p-5">
        {children}
      </div>

      <div className="text-center">
        <Button asChild variant="ghost" size="sm" className="min-h-11">
          <Link href={safeReturnTo === "/checkout" ? "/cart" : "/"}>
            {dict.auth.continueAsGuest}
          </Link>
        </Button>
      </div>
    </div>
  );
}
