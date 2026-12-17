"use client";

import * as React from "react";
import Link from "next/link";
import { Alert, AlertDescription, Badge, Button, Lock, cn } from "@okmart/ui";
import { BillSummaryCard } from "@/components/cart/bill-summary-card";
import type { BillSummary, CheckoutMerchantConfig } from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

function subscribeOnlineStatus(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function useIsOnline(): boolean {
  return React.useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    () => true,
  );
}

interface CheckoutShellProps {
  activeStep: "address" | "delivery" | "payment" | "overview";
  isDemoMode: boolean;
  config: CheckoutMerchantConfig;
  bill?: BillSummary;
  children: React.ReactNode;
}

export function CheckoutShell({
  activeStep,
  isDemoMode,
  config,
  bill,
  children,
}: CheckoutShellProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const isDemoAuthenticated = useStorefrontStore((s) => s.isDemoAuthenticated);
  const sessionStatus = useStorefrontStore((s) => s.sessionStatus);
  const setDemoAuthenticated = useStorefrontStore(
    (s) => s.setDemoAuthenticated,
  );
  const isOnline = useIsOnline();

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const steps = [
    {
      id: "address",
      label: dict.checkout.stepAddress,
      href: "/checkout/address",
    },
    {
      id: "delivery",
      label: dict.checkout.stepDelivery,
      href: "/checkout/delivery",
    },
    {
      id: "payment",
      label: dict.checkout.stepPayment,
      href: "/checkout/payment",
    },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 pb-24 md:pb-8 lg:px-6">
      <header className="flex flex-col gap-3 border-b border-[var(--okmart-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">
              {isDemoMode ? dict.home.demoBadge : dict.checkout.title}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
            {dict.checkout.title}
          </h1>
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            {dict.checkout.subtitle}
          </p>
        </div>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0"
        >
          <Link href="/cart">{dict.checkout.backToCart}</Link>
        </Button>
      </header>

      <Alert variant="info">
        <AlertDescription>
          {isDemoMode
            ? dict.checkout.demoSimulationBanner
            : dict.home.unconfiguredDescription}
        </AlertDescription>
      </Alert>

      {!isOnline ? (
        <Alert variant="warning">
          <AlertDescription>{dict.checkout.offlineWarning}</AlertDescription>
        </Alert>
      ) : null}

      {/* Mobile/Step Progress Bar */}
      {isDemoMode ? (
        <nav aria-label={dict.checkout.title}>
          <ol className="grid grid-cols-3 gap-2">
            {steps.map((step, index) => {
              const current = activeStep === step.id;
              return (
                <li
                  key={step.id}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-[var(--okmart-radius)] border px-3 py-2 text-xs font-semibold",
                    current
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                      : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-muted-fg)]",
                  )}
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--okmart-primary)] text-[11px] font-bold text-[var(--okmart-primary-fg)]">
                    {index + 1}
                  </span>
                  <span className="truncate">{step.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      {/* Authentication Boundary */}
      {isDemoMode ? (
        <section
          aria-label={dict.checkout.authGateTitle}
          className="flex flex-col gap-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--okmart-primary)]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[var(--okmart-fg)]">
                {sessionStatus === "expired"
                  ? dict.account.expiredTitle
                  : dict.checkout.authGateTitle}
              </p>
              <p className="text-xs text-[var(--okmart-muted-fg)]">
                {sessionStatus === "expired"
                  ? dict.account.expiredDescription
                  : dict.checkout.authGateDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant={isDemoAuthenticated ? "outline" : "primary"}
              size="sm"
              onClick={() => setDemoAuthenticated(!isDemoAuthenticated)}
              className="min-h-11"
            >
              {isDemoAuthenticated
                ? dict.checkout.disableDemoSession
                : dict.checkout.enableDemoSession}
            </Button>
            <Button asChild variant="ghost" size="sm" className="min-h-11">
              <Link href="/login?returnTo=/checkout">
                {dict.checkout.signInLinkLabel}
              </Link>
            </Button>
          </div>
        </section>
      ) : null}

      {bill ? (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-6 lg:col-span-7">{children}</div>
          <div className="min-w-0 lg:sticky lg:top-32 lg:col-span-5">
            <BillSummaryCard bill={bill} config={config} />
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
