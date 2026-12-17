"use client";

import * as React from "react";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  Check,
  Eye,
  EyeOff,
  Input,
  KeyRound,
  Label,
  cn,
} from "@okmart/ui";
import {
  evaluateResetTokenParam,
  validatePasswordConfirmation,
  validatePasswordStrength,
} from "@/lib/auth/validation";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AuthShell } from "./auth-shell";

interface ResetPasswordViewProps {
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  tokenParam?: string;
  statusParam?: string;
}

export function ResetPasswordView({
  authConfig,
  isDemoMode,
  tokenParam,
  statusParam,
}: ResetPasswordViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const tokenState = evaluateResetTokenParam({
    token: tokenParam,
    status: statusParam,
  });

  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    password?: boolean;
    confirm?: boolean;
  }>({});
  const [completed, setCompleted] = React.useState(false);

  const rules = validatePasswordStrength(password, authConfig.emailPassword);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!rules.valid) next.password = true;
    if (!validatePasswordConfirmation(password, confirmPassword)) {
      next.confirm = true;
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setCompleted(true);
  };

  return (
    <AuthShell
      title={dict.auth.resetTitle}
      subtitle={dict.auth.resetDesc}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {tokenState !== "valid" ? (
        <div className="space-y-4">
          <Alert variant="error">
            <AlertDescription>
              <strong>
                {tokenState === "expired"
                  ? dict.auth.resetExpiredTokenTitle
                  : tokenState === "missing"
                    ? dict.auth.resetMissingTokenTitle
                    : dict.auth.resetInvalidTokenTitle}
                :
              </strong>{" "}
              {dict.auth.resetTokenInvalidDesc}
            </AlertDescription>
          </Alert>
          <Button asChild variant="primary" className="min-h-11 w-full">
            <Link href="/forgot-password">{dict.auth.forgotPasswordLink}</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11 w-full">
            <Link href="/login">{dict.auth.backToSignIn}</Link>
          </Button>
        </div>
      ) : completed ? (
        <div className="space-y-4">
          <Alert variant="success">
            <AlertDescription>
              <strong>{dict.auth.resetCompletedTitle}:</strong>{" "}
              {dict.auth.resetCompletedDesc}
            </AlertDescription>
          </Alert>
          <Button asChild variant="primary" className="min-h-11 w-full">
            <Link href="/login">{dict.auth.backToSignIn}</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="reset-password">{dict.auth.passwordLabel}</Label>
            <div className="relative">
              <Input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((p) => ({ ...p, password: false }));
                }}
                aria-invalid={errors.password || undefined}
                className="min-h-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword
                    ? dict.auth.passwordHideLabel
                    : dict.auth.passwordShowLabel
                }
                className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] p-2.5 text-xs">
            <p className="font-semibold text-[var(--okmart-fg)]">
              {dict.auth.passwordRequirementsHeading}
            </p>
            <p
              className={cn(
                "flex items-center gap-1.5",
                rules.minLengthMet
                  ? "text-[var(--okmart-primary)]"
                  : "text-[var(--okmart-muted-fg)]",
              )}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.auth.passwordMinLengthRule}</span>
            </p>
            <p
              className={cn(
                "flex items-center gap-1.5",
                rules.letterAndNumberMet
                  ? "text-[var(--okmart-primary)]"
                  : "text-[var(--okmart-muted-fg)]",
              )}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.auth.passwordAlphaNumRule}</span>
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm-password">
              {dict.auth.confirmPasswordLabel}
            </Label>
            <Input
              id="reset-confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((p) => ({ ...p, confirm: false }));
              }}
              aria-invalid={errors.confirm || undefined}
              className="min-h-11"
            />
            {errors.confirm ? (
              <p role="alert" className="text-xs text-[var(--okmart-error)]">
                {dict.auth.passwordMismatchError}
              </p>
            ) : null}
          </div>

          <Button type="submit" variant="primary" className="min-h-11 w-full">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {dict.auth.resetSubmitButton}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
