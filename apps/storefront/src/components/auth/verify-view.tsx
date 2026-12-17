"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  Input,
  Label,
  Mail,
} from "@okmart/ui";
import { isValidEmailAddress } from "@/lib/auth/validation";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AuthShell } from "./auth-shell";

interface VerifyViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  statusParam?: string;
}

export function VerifyView({
  authConfig,
  isDemoMode,
  statusParam,
}: VerifyViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState(false);
  const [resent, setResent] = React.useState(false);

  const handleResend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmailAddress(email)) {
      setError(true);
      return;
    }
    setError(false);
    setResent(true);
  };

  return (
    <AuthShell
      title={dict.auth.verifyPageTitle}
      subtitle={dict.auth.verifyPageDesc}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <div className="space-y-4">
        <Alert variant={statusParam === "failed" ? "error" : "info"}>
          <AlertDescription>
            {statusParam === "failed" ? (
              dict.auth.verifyFailedLabel
            ) : (
              <>
                <strong>{dict.auth.emailVerificationPendingTitle}:</strong>{" "}
                {dict.auth.emailVerificationPendingDesc}
              </>
            )}
          </AlertDescription>
        </Alert>

        <form onSubmit={handleResend} className="space-y-3" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="verify-email-input">{dict.auth.emailLabel}</Label>
            <Input
              id="verify-email-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(false);
              }}
              placeholder={dict.auth.emailPlaceholder}
              aria-invalid={error || undefined}
              className="min-h-11"
            />
            {error ? (
              <p role="alert" className="text-xs text-[var(--okmart-error)]">
                {dict.auth.emailInvalidError}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="primary" className="min-h-11 w-full">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {dict.auth.resendVerificationButton}
          </Button>
        </form>

        {resent ? (
          <Alert variant="success">
            <AlertDescription>{dict.auth.forgotSubmittedDesc}</AlertDescription>
          </Alert>
        ) : null}

        <Button asChild variant="outline" className="min-h-11 w-full">
          <Link href="/login">{dict.auth.backToSignIn}</Link>
        </Button>
      </div>
    </AuthShell>
  );
}
