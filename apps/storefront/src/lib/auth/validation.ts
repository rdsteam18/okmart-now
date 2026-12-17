import type { StorefrontLocale } from "../i18n/dictionary";
import type {
  AuthMethodConfig,
  AuthProviderId,
  LinkedAuthMethod,
  ResetTokenState,
} from "./types";

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LETTER_RE = /[A-Za-z]/;
const DIGIT_RE = /\d/;

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeIndianMobile(raw);
  return INDIAN_MOBILE_RE.test(normalized);
}

export function formatMaskedMobile(mobile: string): string {
  const clean = normalizeIndianMobile(mobile);
  if (clean.length !== 10) return mobile;
  return `+91 ${clean.slice(0, 2)}XXXX${clean.slice(-4)}`;
}

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length === 0 || trimmed.length > 254) return false;
  return EMAIL_RE.test(trimmed);
}

export interface PasswordValidationResult {
  valid: boolean;
  minLengthMet: boolean;
  letterAndNumberMet: boolean;
}

export function validatePasswordStrength(
  password: string,
  policy: AuthMethodConfig["emailPassword"],
): PasswordValidationResult {
  const minLengthMet = password.length >= policy.minPasswordLength;
  const letterAndNumberMet = policy.requireLetterAndNumber
    ? LETTER_RE.test(password) && DIGIT_RE.test(password)
    : true;
  return {
    valid: minLengthMet && letterAndNumberMet,
    minLengthMet,
    letterAndNumberMet,
  };
}

export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string,
): boolean {
  return password.length > 0 && password === confirmPassword;
}

export function isValidOtpFormat(
  code: string,
  expectedLength: number,
): boolean {
  const clean = code.trim();
  return (
    clean.length === expectedLength &&
    /^\d+$/.test(clean) &&
    expectedLength >= 4 &&
    expectedLength <= 8
  );
}

/**
 * Sanitizes internal return paths to block open redirect vectors (`//evil.com`, `https://`, `\`, etc.).
 */
export function sanitizeReturnDestination(
  rawReturnTo: string | null | undefined,
  fallback = "/account",
): string {
  if (!rawReturnTo) return fallback;
  const trimmed = rawReturnTo.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("\\") || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return fallback;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("/login") ||
    lower.startsWith("/register") ||
    lower.startsWith("/forgot-password") ||
    lower.startsWith("/reset-password")
  ) {
    return fallback;
  }
  return trimmed;
}

export function hasAnyEnabledAuthProvider(config: AuthMethodConfig): boolean {
  return (
    config.mobileOtp.enabled ||
    config.emailOtp.enabled ||
    config.emailPassword.enabled ||
    (config.google.enabled && config.google.configured)
  );
}

export function canUnlinkAuthMethod(
  methods: LinkedAuthMethod[],
  targetProvider: AuthProviderId,
): boolean {
  const linkedCount = methods.filter((m) => m.linked).length;
  const target = methods.find((m) => m.provider === targetProvider);
  if (!target || !target.linked) return false;
  return linkedCount > 1;
}

export function isValidAvatarUrl(raw: string | undefined): boolean {
  if (!raw || raw.trim().length === 0) return true;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface ProfileValidationResult {
  valid: boolean;
  fullNameValid: boolean;
  avatarValid: boolean;
}

export function validateProfileDraft(draft: {
  fullName: string;
  preferredLanguage: StorefrontLocale;
  avatarUrl?: string;
}): ProfileValidationResult {
  const fullNameValid = draft.fullName.trim().length >= 2;
  const avatarValid = isValidAvatarUrl(draft.avatarUrl);
  return {
    valid: fullNameValid && avatarValid,
    fullNameValid,
    avatarValid,
  };
}

export function evaluateResetTokenParam(params: {
  token?: string;
  status?: string;
}): ResetTokenState {
  if (params.status === "expired") return "expired";
  if (params.status === "invalid") return "invalid";
  if (!params.token || params.token.trim().length === 0) return "missing";
  if (params.token.trim().length < 8 || params.token.trim() === "invalid") {
    return "invalid";
  }
  if (params.token.trim() === "expired") return "expired";
  return "valid";
}
