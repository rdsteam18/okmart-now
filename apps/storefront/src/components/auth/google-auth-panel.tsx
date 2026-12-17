"use client";

import * as React from "react";
import { Alert, AlertDescription, Button, Separator } from "@okmart/ui";
import type { AuthMethodConfig, GoogleAuthOutcome } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface GoogleAuthPanelProps {
  config: AuthMethodConfig["google"];
}

export function GoogleAuthPanel({ config }: GoogleAuthPanelProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [outcome, setOutcome] = React.useState<GoogleAuthOutcome>("idle");

  const handleGoogleClick = () => {
    if (!config.enabled) return;
    if (!config.configured) {
      setOutcome("unavailable");
      return;
    }
    setOutcome("preparing");
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs font-medium text-[var(--okmart-muted-fg)]">
          OAuth
        </span>
        <Separator className="flex-1" />
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={!config.enabled}
        onClick={handleGoogleClick}
        aria-describedby="google-auth-status-note"
        className="min-h-11 w-full"
      >
        {dict.auth.googleContinueButton}
      </Button>

      <p
        id="google-auth-status-note"
        className="text-center text-xs text-[var(--okmart-muted-fg)]"
      >
        {!config.enabled
          ? dict.auth.googleDisabledLabel
          : !config.configured
            ? dict.auth.googleUnavailableLabel
            : null}
      </p>

      {outcome !== "idle" ? (
        <Alert variant={outcome === "preparing" ? "info" : "warning"}>
          <AlertDescription>
            {outcome === "preparing"
              ? dict.auth.googlePreparingLabel
              : outcome === "cancelled"
                ? dict.auth.googleCancelledLabel
                : outcome === "provider_error"
                  ? dict.auth.googleErrorLabel
                  : dict.auth.googleUnavailableLabel}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
