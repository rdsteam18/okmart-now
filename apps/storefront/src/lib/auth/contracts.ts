import type { CheckoutAddress } from "../checkout/types";
import type { StorefrontLocale } from "../i18n/dictionary";
import type {
  AuthProviderId,
  CustomerPreferences,
  CustomerProfile,
  CustomerSessionRecord,
  CustomerSessionStatus,
  GuestCartMergeConflict,
  PrivacyRequestStatus,
} from "./types";

/**
 * Future B4 Backend Service Contracts (Phase B3.6 interface definitions).
 *
 * Better Auth (`/api/auth/*`) will handle:
 * - getSession, email/password sign-in & sign-up, email verification & resend,
 *   forget-password & reset-password, Google OAuth initiation & callback,
 *   active session listing/revocation, account linking/unlinking, and logout.
 *
 * OKmart Now App APIs (`/api/v1/account/*`) will handle:
 * - Indian mobile OTP dispatch & verification (backed by rate limiting),
 * - Customer profile updates & verified email/mobile change verification flows,
 * - Customer address CRUD with authoritative server pincode serviceability,
 * - Guest cart merge validation against live catalog/stock/prices,
 * - DPDP consent persistence, personal data export, and statutory deletion workflows.
 */

export interface GetSessionResponse {
  status: CustomerSessionStatus;
  profile: CustomerProfile | null;
  requiresReauthenticationForSensitiveActions: boolean;
}

export interface StartMobileVerificationRequest {
  mobileNumber: string;
  purpose: "login" | "register" | "change_mobile" | "reauth";
}

export interface StartMobileVerificationResponse {
  challengeId: string;
  expiresInSeconds: number;
  resendAvailableInSeconds: number;
}

export interface VerifyMobileOtpRequest {
  challengeId: string;
  mobileNumber: string;
  code: string;
}

export interface StartEmailVerificationRequest {
  email: string;
  purpose: "login" | "register" | "verify_email" | "change_email";
}

export interface VerifyEmailOtpRequest {
  challengeId: string;
  email: string;
  code: string;
}

export interface EmailPasswordSignInRequest {
  email: string;
  password: string;
  returnTo?: string;
}

export interface RegisterCustomerRequest {
  fullName: string;
  email: string;
  mobileNumber?: string;
  password: string;
  preferredLanguage: StorefrontLocale;
  marketingConsent: boolean;
}

export interface RequestPasswordResetRequest {
  email: string;
}

export interface ConfirmPasswordResetRequest {
  token: string;
  newPassword: string;
}

export interface GoogleOAuthInitiationRequest {
  callbackUrl: string;
}

export interface ProfileUpdateRequest {
  fullName: string;
  preferredLanguage: StorefrontLocale;
  avatarUrl?: string;
}

export interface AddressMutationRequest {
  address: Omit<CheckoutAddress, "id">;
  makeDefault?: boolean;
}

export interface GuestCartMergeRequest {
  guestLines: Array<{
    productId: string;
    variantId: string;
    quantity: number;
    requestedGrams?: number;
  }>;
}

export interface GuestCartMergeResponse {
  mergedItemCount: number;
  conflicts: GuestCartMergeConflict[];
}

export interface SessionListResponse {
  sessions: CustomerSessionRecord[];
}

export interface RevokeSessionRequest {
  sessionId: string;
}

export interface LinkAccountRequest {
  provider: AuthProviderId;
}

export interface UnlinkAccountRequest {
  provider: AuthProviderId;
  reauthToken: string;
}

export interface ConsentUpdateRequest {
  preferences: CustomerPreferences;
}

export interface PrivacyExportRequestResponse {
  request: PrivacyRequestStatus;
}

export interface AccountDeletionRequest {
  reauthConfirmed: boolean;
  confirmationText: string;
}
