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

interface ForgotPasswordViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function ForgotPasswordView({
  authConfig,
  isDemoMode,
}: ForgotPasswordViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [email, setEmail] = React.useState("");
  const [invalid, setInvalid] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmailAddress(email)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setSubmitted(true);
  };

  return (
    <AuthShell
      title={dict.auth.forgotTitle}
      subtitle={dict.auth.forgotDesc}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {submitted ? (
        <div className="space-y-4">
          <Alert variant="success">
            <AlertDescription>
              <strong>{dict.auth.forgotSubmittedTitle}:</strong>{" "}
              {dict.auth.forgotSubmittedDesc}
            </AlertDescription>
          </Alert>
          <Button asChild variant="primary" className="min-h-11 w-full">
            <Link href="/login">{dict.auth.backToSignIn}</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">{dict.auth.emailLabel}</Label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setInvalid(false);
              }}
              placeholder={dict.auth.emailPlaceholder}
              aria-invalid={invalid || undefined}
              className="min-h-11"
            />
            {invalid ? (
              <p role="alert" className="text-xs text-[var(--okmart-error)]">
                {dict.auth.emailInvalidError}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="primary" className="min-h-11 w-full">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {dict.auth.forgotSubmitButton}
          </Button>

          <Button asChild variant="outline" className="min-h-11 w-full">
            <Link href="/login">{dict.auth.backToSignIn}</Link>
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
