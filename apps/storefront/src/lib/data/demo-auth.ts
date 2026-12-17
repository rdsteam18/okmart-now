import type { CheckoutAddress } from "../checkout/types";
import type {
  AuthMethodConfig,
  CustomerProfile,
  CustomerSessionRecord,
  LinkedAuthMethod,
} from "../auth/types";
import { DEMO_SYNTHETIC_ADDRESS_PRESET } from "./demo-checkout";

export const DEMO_AUTH_CONFIG: AuthMethodConfig = {
  isDemoConfig: true,
  mobileOtp: {
    enabled: true,
    otpLength: 6,
    expirySeconds: 120,
    resendCooldownSeconds: 30,
  },
  emailOtp: {
    enabled: true,
    otpLength: 6,
    expirySeconds: 300,
    resendCooldownSeconds: 30,
  },
  emailPassword: {
    enabled: true,
    registrationEnabled: true,
    minPasswordLength: 8,
    requireLetterAndNumber: true,
  },
  // Google OAuth remains disabled/unconfigured until Better Auth + Google credentials connect in B4.
  google: {
    enabled: false,
    configured: false,
  },
  khataEnabled: true,
  marketingOptInAvailable: true,
};

export const UNCONFIGURED_AUTH_CONFIG: AuthMethodConfig = {
  isDemoConfig: false,
  mobileOtp: {
    enabled: false,
    otpLength: 6,
    expirySeconds: 120,
    resendCooldownSeconds: 30,
  },
  emailOtp: {
    enabled: false,
    otpLength: 6,
    expirySeconds: 300,
    resendCooldownSeconds: 30,
  },
  emailPassword: {
    enabled: false,
    registrationEnabled: false,
    minPasswordLength: 8,
    requireLetterAndNumber: true,
  },
  google: {
    enabled: false,
    configured: false,
  },
  khataEnabled: false,
  marketingOptInAvailable: false,
};

export const DEMO_SYNTHETIC_CUSTOMER_PROFILE: CustomerProfile = {
  id: "demo-customer-01",
  fullName: "Demo Shopper",
  email: "demo.shopper@example.invalid",
  emailVerified: true,
  mobile: "9800000000",
  mobileVerified: true,
  preferredLanguage: "en",
};

export const DEMO_SYNTHETIC_LINKED_METHODS: LinkedAuthMethod[] = [
  {
    provider: "mobile_otp",
    linked: true,
    verified: true,
    identifierPreview: "+91 98XXXX0000",
  },
  {
    provider: "email_password",
    linked: true,
    verified: true,
    identifierPreview: "demo.shopper@example.invalid",
  },
  {
    provider: "email_otp",
    linked: true,
    verified: true,
    identifierPreview: "demo.shopper@example.invalid",
  },
  {
    provider: "google",
    linked: false,
    verified: false,
  },
];

export const DEMO_SYNTHETIC_SESSIONS: CustomerSessionRecord[] = [
  {
    id: "sess-demo-current",
    deviceLabel: "Current Demo Browser Session",
    browserLabel: "Synthetic Session Fixture",
    lastActivityLabel: "Active now (in-memory only)",
    current: true,
    isSyntheticDemo: true,
  },
  {
    id: "sess-demo-secondary",
    deviceLabel: "Secondary Demo Device Fixture",
    browserLabel: "Synthetic Session Fixture",
    lastActivityLabel: "Sample prior session",
    current: false,
    isSyntheticDemo: true,
  },
];

export const DEMO_SYNTHETIC_SAVED_ADDRESSES: CheckoutAddress[] = [
  DEMO_SYNTHETIC_ADDRESS_PRESET,
  {
    id: "addr-demo-work",
    recipientName: "Demo Shopper",
    mobile: "9800000000",
    houseFlat: "Suite 204",
    buildingSociety: "Sample Business Plaza",
    streetArea: "Station Road",
    landmark: "Opposite Demo Park",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    label: "work",
    pinConfirmed: false,
  },
];
