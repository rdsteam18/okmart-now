export type AppTarget = "storefront" | "admin";
export type RuntimeEnvironment = "development" | "test" | "production";

export const APP_DEFAULT_URLS: Readonly<Record<AppTarget, string>> = {
  storefront: "http://localhost:3000",
  admin: "http://localhost:3001",
};

export const ALLOWED_PUBLIC_PROTOCOLS: ReadonlyArray<string> = [
  "http:",
  "https:",
];

export const ALLOWED_DATABASE_PROTOCOLS: ReadonlyArray<string> = [
  "postgres:",
  "postgresql:",
];

export const SERVER_SERVICES = [
  "database",
  "auth",
  "encryption",
  "cloudinary",
  "razorpay",
] as const;

export type ServerServiceName = (typeof SERVER_SERVICES)[number];

/**
 * Business and merchant settings that must live in validated database-backed
 * configuration rather than static infrastructure environment variables.
 */
export const MERCHANT_MANAGED_SETTINGS = [
  "storeNameAndBranding",
  "themeConfiguration",
  "storeOpeningHours",
  "deliveryZonesAndFees",
  "paymentMethodAvailability",
  "gstAndBillingPreferences",
  "featureFlags",
  "inventoryMode",
  "homepageContent",
  "merchantSpecificIntegrationSettings",
] as const;

/**
 * Security controls must never be toggleable via merchant feature flags.
 */
export const NON_DISABLEABLE_SECURITY_CONTROLS = [
  "serverOnlySecretIsolation",
  "encryptionAtRestForMerchantSecrets",
  "authenticationAndSessionVerification",
  "webhookSignatureVerification",
  "inputAndEnvironmentValidation",
] as const;
