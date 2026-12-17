"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Button,
  Input,
  Label,
  Smartphone,
} from "@okmart/ui";
import {
  isValidIndianMobile,
  isValidOtpFormat,
  normalizeIndianMobile,
  sanitizeReturnDestination,
} from "@/lib/auth/validation";
import type {
  AuthMethodConfig,
  OtpVerificationFailureReason,
} from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface MobileOtpPanelProps {
  config: AuthMethodConfig["mobileOtp"];
  isDemoMode: boolean;
  returnTo?: string;
}

export function MobileOtpPanel({
  config,
  isDemoMode,
  returnTo,
}: MobileOtpPanelProps) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const activateSyntheticDemoSession = useStorefrontStore(
    (s) => s.activateSyntheticDemoSession,
  );
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [step, setStep] = React.useState<"phone" | "otp">("phone");
  const [mobile, setMobile] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [mobileError, setMobileError] = React.useState(false);
  const [otpError, setOtpError] = React.useState(false);
  const [failureReason, setFailureReason] =
    React.useState<OtpVerificationFailureReason | null>(null);
  const [cooldown, setCooldown] = React.useState(0);
  const [resendCount, setResendCount] = React.useState(0);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setFailureReason(null);
    if (!isValidIndianMobile(mobile)) {
      setMobileError(true);
      return;
    }
    setMobileError(false);
    setSubmitting(true);
    setStep("otp");
    setCooldown(config.resendCooldownSeconds);
    setSubmitting(false);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setFailureReason(null);
    if (!isValidOtpFormat(otp, config.otpLength)) {
      setOtpError(true);
      setFailureReason("invalid_code");
      return;
    }
    setOtpError(false);
    // Arbitrary OTPs are never accepted without backend verification.
    setFailureReason("verification_failed");
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    if (resendCount >= 2) {
      setFailureReason("rate_limited");
      return;
    }
    setFailureReason(null);
    setResendCount((c) => c + 1);
    setCooldown(config.resendCooldownSeconds);
  };

  const handleDemoLogin = () => {
    if (!isDemoMode) return;
    activateSyntheticDemoSession("mobile_otp");
    router.push(sanitizeReturnDestination(returnTo, "/account"));
  };

  if (step === "phone") {
    return (
      <form onSubmit={handleRequestOtp} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="auth-mobile-input">{dict.auth.mobileLabel}</Label>
          <div className="flex items-center gap-2">
            <span className="inline-flex min-h-11 shrink-0 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)] px-3 text-sm font-semibold text-[var(--okmart-fg)]">
              +91
            </span>
            <Input
              id="auth-mobile-input"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                setMobileError(false);
              }}
              placeholder={dict.auth.mobilePlaceholder}
              aria-invalid={mobileError || undefined}
              className="min-h-11 flex-1"
            />
          </div>
          {mobileError ? (
            <p role="alert" className="text-xs text-[var(--okmart-error)]">
              {dict.auth.mobileInvalidError}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          className="min-h-11 w-full"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          {dict.auth.sendOtpButton}
        </Button>

        {isDemoMode ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleDemoLogin}
            className="min-h-11 w-full"
          >
            {dict.auth.demoSignInMobileButton}
          </Button>
        ) : null}
      </form>
    );
  }

  return (
    <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
      <div className="flex items-center justify-between gap-2 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] px-3 py-2 text-xs">
        <span className="font-medium text-[var(--okmart-fg)] tabular-nums">
          +91 {normalizeIndianMobile(mobile)}
        </span>
        <button
          type="button"
          onClick={() => {
            setStep("phone");
            setOtp("");
            setOtpError(false);
            setFailureReason(null);
          }}
          className="cursor-pointer font-semibold text-[var(--okmart-primary)] hover:underline"
        >
          {dict.auth.changeMobileButton}
        </button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="auth-mobile-otp-input">{dict.auth.otpInputLabel}</Label>
        <Input
          id="auth-mobile-otp-input"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={config.otpLength}
          value={otp}
          onChange={(e) => {
            setOtp(
              e.target.value.replace(/\D/g, "").slice(0, config.otpLength),
            );
            setOtpError(false);
            setFailureReason(null);
          }}
          placeholder={"0".repeat(config.otpLength)}
          aria-invalid={otpError || undefined}
          className="min-h-11 tracking-widest tabular-nums"
        />
        {otpError ? (
          <p role="alert" className="text-xs text-[var(--okmart-error)]">
            {dict.auth.otpInvalidError}
          </p>
        ) : null}
      </div>

      {failureReason && failureReason !== "invalid_code" ? (
        <Alert variant="warning">
          <AlertDescription>
            {failureReason === "expired_code"
              ? dict.auth.otpExpiredLabel
              : failureReason === "rate_limited"
                ? dict.auth.otpRateLimitLabel
                : dict.auth.otpVerifyFailedLabel}
          </AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" variant="primary" className="min-h-11 w-full">
        {dict.auth.verifyOtpButton}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          disabled={cooldown > 0}
          onClick={handleResend}
          className="min-h-11 cursor-pointer font-semibold text-[var(--okmart-primary)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cooldown > 0
            ? `${dict.auth.resendWaitPrefix} ${cooldown}s`
            : dict.auth.resendOtpButton}
        </button>

        <button
          type="button"
          onClick={() => setFailureReason("expired_code")}
          className="min-h-11 cursor-pointer text-[var(--okmart-muted-fg)] hover:underline"
        >
          Preview expired state
        </button>
      </div>

      {isDemoMode ? (
        <Button
          type="button"
          variant="outline"
          onClick={handleDemoLogin}
          className="min-h-11 w-full"
        >
          {dict.auth.demoSignInMobileButton}
        </Button>
      ) : null}
    </form>
  );
}
