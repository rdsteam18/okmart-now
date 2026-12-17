"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Button,
  Check,
  Eye,
  EyeOff,
  Input,
  Label,
  Mail,
  cn,
} from "@okmart/ui";
import {
  isValidEmailAddress,
  isValidOtpFormat,
  sanitizeReturnDestination,
  validatePasswordConfirmation,
  validatePasswordStrength,
} from "@/lib/auth/validation";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface EmailAuthPanelProps {
  mode: "login" | "register";
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
  returnTo?: string;
}

export function EmailAuthPanel({
  mode,
  authConfig,
  isDemoMode,
  returnTo,
}: EmailAuthPanelProps) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const activateSyntheticDemoSession = useStorefrontStore(
    (s) => s.activateSyntheticDemoSession,
  );
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const allowPassword = authConfig.emailPassword.enabled;
  const allowEmailOtp = authConfig.emailOtp.enabled && mode === "login";

  const [subMode, setSubMode] = React.useState<"password" | "otp">(
    allowPassword ? "password" : "otp",
  );
  const activeSubMode =
    mode === "register" ? "password" : allowEmailOtp ? subMode : "password";

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");

  const [errors, setErrors] = React.useState<{
    fullName?: boolean;
    email?: boolean;
    password?: boolean;
    confirm?: boolean;
    otp?: boolean;
  }>({});
  const [authNotice, setAuthNotice] = React.useState<string | null>(null);

  const passwordRules = validatePasswordStrength(
    password,
    authConfig.emailPassword,
  );

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthNotice(null);
    const nextErrors: typeof errors = {};

    if (mode === "register" && fullName.trim().length < 2) {
      nextErrors.fullName = true;
    }
    if (!isValidEmailAddress(email)) {
      nextErrors.email = true;
    }
    if (mode === "register") {
      if (!passwordRules.valid) nextErrors.password = true;
      if (!validatePasswordConfirmation(password, confirmPassword)) {
        nextErrors.confirm = true;
      }
    } else if (password.length === 0) {
      nextErrors.password = true;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    // Do not persist, log, or transmit credentials to mock endpoints; surface generic notice.
    setAuthNotice(dict.auth.genericAuthFailedNotice);
  };

  const handleEmailOtpRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthNotice(null);
    if (!isValidEmailAddress(email)) {
      setErrors({ email: true });
      return;
    }
    setErrors({});
    if (!otpSent) {
      setOtpSent(true);
      return;
    }
    if (!isValidOtpFormat(otpCode, authConfig.emailOtp.otpLength)) {
      setErrors({ otp: true });
      return;
    }
    setAuthNotice(dict.auth.otpVerifyFailedLabel);
  };

  const handleDemoEmailSignIn = () => {
    if (!isDemoMode) return;
    activateSyntheticDemoSession(
      activeSubMode === "otp" ? "email_otp" : "email_password",
      mode === "register" && fullName.trim().length >= 2
        ? { fullName: fullName.trim() }
        : undefined,
    );
    router.push(sanitizeReturnDestination(returnTo, "/account"));
  };

  return (
    <div className="space-y-4">
      {allowPassword && allowEmailOtp ? (
        <div
          role="group"
          aria-label={dict.auth.methodEmail}
          className="grid grid-cols-2 gap-1.5 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] p-1"
        >
          <button
            type="button"
            onClick={() => {
              setSubMode("password");
              setAuthNotice(null);
              setErrors({});
            }}
            className={cn(
              "min-h-10 cursor-pointer rounded-[var(--okmart-radius-sm)] px-2 text-xs font-semibold transition-colors",
              activeSubMode === "password"
                ? "bg-[var(--okmart-surface)] text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)]"
                : "text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
            )}
          >
            {dict.auth.emailModePassword}
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode("otp");
              setAuthNotice(null);
              setErrors({});
            }}
            className={cn(
              "min-h-10 cursor-pointer rounded-[var(--okmart-radius-sm)] px-2 text-xs font-semibold transition-colors",
              activeSubMode === "otp"
                ? "bg-[var(--okmart-surface)] text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)]"
                : "text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
            )}
          >
            {dict.auth.emailModeOtp}
          </button>
        </div>
      ) : null}

      {activeSubMode === "password" ? (
        <form
          onSubmit={handlePasswordSubmit}
          className="space-y-3.5"
          noValidate
        >
          {mode === "register" ? (
            <div className="space-y-1.5">
              <Label htmlFor="auth-fullname">{dict.auth.fullNameLabel}</Label>
              <Input
                id="auth-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setErrors((p) => ({ ...p, fullName: false }));
                }}
                aria-invalid={errors.fullName || undefined}
                className="min-h-11"
              />
              {errors.fullName ? (
                <p role="alert" className="text-xs text-[var(--okmart-error)]">
                  {dict.auth.fullNameInvalidError}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="auth-email">{dict.auth.emailLabel}</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((p) => ({ ...p, email: false }));
              }}
              placeholder={dict.auth.emailPlaceholder}
              aria-invalid={errors.email || undefined}
              className="min-h-11"
            />
            {errors.email ? (
              <p role="alert" className="text-xs text-[var(--okmart-error)]">
                {dict.auth.emailInvalidError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="auth-password">{dict.auth.passwordLabel}</Label>
              {mode === "login" ? (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[var(--okmart-primary)] hover:underline"
                >
                  {dict.auth.forgotPasswordLink}
                </Link>
              ) : null}
            </div>
            <div className="relative">
              <Input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((p) => ({ ...p, password: false }));
                }}
                placeholder={dict.auth.passwordPlaceholder}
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

          {mode === "register" ? (
            <>
              <div
                aria-label={dict.auth.passwordRequirementsHeading}
                className="space-y-1 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] p-2.5 text-xs"
              >
                <p className="font-semibold text-[var(--okmart-fg)]">
                  {dict.auth.passwordRequirementsHeading}
                </p>
                <p
                  className={cn(
                    "flex items-center gap-1.5",
                    passwordRules.minLengthMet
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
                    passwordRules.letterAndNumberMet
                      ? "text-[var(--okmart-primary)]"
                      : "text-[var(--okmart-muted-fg)]",
                  )}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.auth.passwordAlphaNumRule}</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="auth-confirm-password">
                  {dict.auth.confirmPasswordLabel}
                </Label>
                <Input
                  id="auth-confirm-password"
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
                  <p
                    role="alert"
                    className="text-xs text-[var(--okmart-error)]"
                  >
                    {dict.auth.passwordMismatchError}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}

          {authNotice ? (
            <Alert variant="warning">
              <AlertDescription>{authNotice}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="submit" variant="primary" className="min-h-11 w-full">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {mode === "register"
              ? dict.auth.submitRegisterButton
              : dict.auth.submitSignInButton}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleEmailOtpRequest}
          className="space-y-3.5"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="auth-email-otp">{dict.auth.emailLabel}</Label>
            <Input
              id="auth-email-otp"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((p) => ({ ...p, email: false }));
              }}
              placeholder={dict.auth.emailPlaceholder}
              aria-invalid={errors.email || undefined}
              className="min-h-11"
            />
            {errors.email ? (
              <p role="alert" className="text-xs text-[var(--okmart-error)]">
                {dict.auth.emailInvalidError}
              </p>
            ) : null}
          </div>

          {otpSent ? (
            <>
              <Alert variant="info">
                <AlertDescription>
                  <strong>{dict.auth.emailVerificationPendingTitle}:</strong>{" "}
                  {dict.auth.emailVerificationPendingDesc}
                </AlertDescription>
              </Alert>

              <div className="space-y-1.5">
                <Label htmlFor="auth-email-otp-code">
                  {dict.auth.otpInputLabel}
                </Label>
                <Input
                  id="auth-email-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={authConfig.emailOtp.otpLength}
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, authConfig.emailOtp.otpLength),
                    );
                    setErrors((p) => ({ ...p, otp: false }));
                  }}
                  aria-invalid={errors.otp || undefined}
                  className="min-h-11 tracking-widest tabular-nums"
                />
                {errors.otp ? (
                  <p
                    role="alert"
                    className="text-xs text-[var(--okmart-error)]"
                  >
                    {dict.auth.otpInvalidError}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}

          {authNotice ? (
            <Alert variant="warning">
              <AlertDescription>{authNotice}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="submit" variant="primary" className="min-h-11 w-full">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {otpSent ? dict.auth.verifyOtpButton : dict.auth.sendEmailOtpButton}
          </Button>
        </form>
      )}

      {isDemoMode ? (
        <Button
          type="button"
          variant="outline"
          onClick={handleDemoEmailSignIn}
          className="min-h-11 w-full"
        >
          {mode === "register"
            ? dict.auth.demoRegisterEmailButton
            : dict.auth.demoSignInEmailButton}
        </Button>
      ) : null}
    </div>
  );
}
