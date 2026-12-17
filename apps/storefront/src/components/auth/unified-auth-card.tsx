"use client";

import * as React from "react";
import { Alert, AlertDescription, EmptyState, Lock, cn } from "@okmart/ui";
import { hasAnyEnabledAuthProvider } from "@/lib/auth/validation";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AuthShell } from "./auth-shell";
import { EmailAuthPanel } from "./email-auth-panel";
import { GoogleAuthPanel } from "./google-auth-panel";
import { MobileOtpPanel } from "./mobile-otp-panel";

interface UnifiedAuthCardProps {
  defaultMode: "login" | "register";
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  returnTo?: string;
  reason?: string;
}

export function UnifiedAuthCard({
  defaultMode,
  authConfig,
  isDemoMode,
  returnTo,
  reason,
}: UnifiedAuthCardProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [mode, setMode] = React.useState<"login" | "register">(defaultMode);
  const mobileEnabled = authConfig.mobileOtp.enabled;
  const emailEnabled =
    authConfig.emailPassword.enabled || authConfig.emailOtp.enabled;
  const anyEnabled = hasAnyEnabledAuthProvider(authConfig);

  const [methodTab, setMethodTab] = React.useState<"mobile" | "email">(() => {
    if (defaultMode === "register" && emailEnabled) return "email";
    return mobileEnabled ? "mobile" : "email";
  });

  const handleModeChange = (nextMode: "login" | "register") => {
    setMode(nextMode);
    if (nextMode === "register" && emailEnabled) {
      setMethodTab("email");
    }
  };

  return (
    <AuthShell
      title={
        mode === "register" ? dict.auth.registerTitle : dict.auth.signInTitle
      }
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      rawReturnTo={returnTo}
      reason={reason}
    >
      {!anyEnabled ? (
        <EmptyState
          icon={<Lock className="h-5 w-5" aria-hidden="true" />}
          title={dict.auth.unavailableTitle}
          description={dict.auth.unavailableDesc}
        />
      ) : (
        <div className="space-y-4">
          {authConfig.emailPassword.registrationEnabled ? (
            <div
              role="tablist"
              aria-label={dict.auth.signInTitle}
              className="grid grid-cols-2 gap-2 border-b border-[var(--okmart-border)] pb-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => handleModeChange("login")}
                className={cn(
                  "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-sm font-semibold transition-colors",
                  mode === "login"
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                )}
              >
                {dict.auth.tabSignIn}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => handleModeChange("register")}
                className={cn(
                  "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-sm font-semibold transition-colors",
                  mode === "register"
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
                )}
              >
                {dict.auth.tabRegister}
              </button>
            </div>
          ) : null}

          {mobileEnabled && emailEnabled ? (
            <div
              role="tablist"
              aria-label={dict.auth.methodMobileOtp}
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={methodTab === "mobile"}
                onClick={() => setMethodTab("mobile")}
                className={cn(
                  "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-xs font-semibold transition-colors sm:text-sm",
                  methodTab === "mobile"
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
                )}
              >
                {dict.auth.methodMobileOtp}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={methodTab === "email"}
                onClick={() => setMethodTab("email")}
                className={cn(
                  "min-h-11 cursor-pointer rounded-[var(--okmart-radius)] border px-3 text-xs font-semibold transition-colors sm:text-sm",
                  methodTab === "email"
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
                )}
              >
                {dict.auth.methodEmail}
              </button>
            </div>
          ) : null}

          {methodTab === "mobile" && mobileEnabled ? (
            <MobileOtpPanel
              config={authConfig.mobileOtp}
              isDemoMode={isDemoMode}
              returnTo={returnTo}
            />
          ) : emailEnabled ? (
            <EmailAuthPanel
              mode={mode}
              authConfig={authConfig}
              isDemoMode={isDemoMode}
              returnTo={returnTo}
            />
          ) : (
            <Alert variant="warning">
              <AlertDescription>{dict.auth.unavailableDesc}</AlertDescription>
            </Alert>
          )}

          <GoogleAuthPanel config={authConfig.google} />
        </div>
      )}
    </AuthShell>
  );
}
