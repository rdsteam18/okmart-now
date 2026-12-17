import type { StorefrontLocale } from "../i18n/dictionary";

export type AuthProviderId =
  "mobile_otp" | "email_otp" | "email_password" | "google";

export interface AuthMethodConfig {
  isDemoConfig: boolean;
  mobileOtp: {
    enabled: boolean;
    otpLength: number;
    expirySeconds: number;
    resendCooldownSeconds: number;
  };
  emailOtp: {
    enabled: boolean;
    otpLength: number;
    expirySeconds: number;
    resendCooldownSeconds: number;
  };
  emailPassword: {
    enabled: boolean;
    registrationEnabled: boolean;
    minPasswordLength: number;
    requireLetterAndNumber: boolean;
  };
  google: {
    enabled: boolean;
    configured: boolean;
  };
  khataEnabled: boolean;
  marketingOptInAvailable: boolean;
}

export type CustomerSessionStatus =
  | "guest"
  | "loading"
  | "authenticated"
  | "expired"
  | "verification_required"
  | "disabled"
  | "service_unavailable";

export interface CustomerProfile {
  id: string;
  fullName: string;
  email?: string;
  emailVerified: boolean;
  mobile?: string;
  mobileVerified: boolean;
  avatarUrl?: string;
  preferredLanguage: StorefrontLocale;
}

export interface LinkedAuthMethod {
  provider: AuthProviderId;
  linked: boolean;
  verified: boolean;
  identifierPreview?: string;
}

export interface CustomerSessionRecord {
  id: string;
  deviceLabel: string;
  browserLabel: string;
  lastActivityLabel: string;
  current: boolean;
  isSyntheticDemo: true;
}

export interface CustomerPreferences {
  marketingEmailOptIn: boolean;
  marketingWhatsAppOptIn: boolean;
  transactionalOrderAlerts: boolean;
  transactionalPriceDropAlerts: boolean;
}

export interface PrivacyRequestStatus {
  kind: "data_export" | "account_deletion";
  status: "not_requested" | "pending_backend_b4";
  requestedAtLabel?: string;
}

export type ResetTokenState = "valid" | "missing" | "invalid" | "expired";

export type GoogleAuthOutcome =
  "idle" | "preparing" | "cancelled" | "provider_error" | "unavailable";

export type OtpVerificationFailureReason =
  "invalid_code" | "expired_code" | "rate_limited" | "verification_failed";

export interface GuestCartMergeConflict {
  itemKey: string;
  issue: "duplicate_variant" | "unavailable" | "price_changed";
}
