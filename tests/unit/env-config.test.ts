import { describe, expect, it } from "vitest";
import {
  APP_DEFAULT_URLS,
  MERCHANT_MANAGED_SETTINGS,
  NON_DISABLEABLE_SECURITY_CONTROLS,
} from "../../packages/config/src/defaults";
import {
  ConfigValidationError,
  getPublicConfig,
  parsePublicConfig,
} from "../../packages/config/src/public";
import {
  getAllServiceStatuses,
  getAuthConfig,
  getCloudinaryConfig,
  getDatabaseConfig,
  getEncryptionConfig,
  getRazorpayConfig,
  getRuntimeEnvironment,
  getServiceStatus,
} from "../../packages/config/src/server";

describe("@okmart/config environment validation", () => {
  it("provides app-specific defaults and accepts valid public URLs", () => {
    const sfDefault = parsePublicConfig("storefront", {});
    const adDefault = parsePublicConfig("admin", {});
    expect(sfDefault.appUrl).toBe(APP_DEFAULT_URLS.storefront);
    expect(adDefault.appUrl).toBe(APP_DEFAULT_URLS.admin);
    expect(getPublicConfig("storefront").appUrl).toBe(
      APP_DEFAULT_URLS.storefront,
    );

    const custom = parsePublicConfig("storefront", {
      NEXT_PUBLIC_APP_URL: "https://shop.okmartnow.com/catalog",
      NEXT_PUBLIC_ASSET_BASE_URL: "https://res.cloudinary.com/demo",
    });
    expect(custom.appUrl).toBe("https://shop.okmartnow.com");
    expect(custom.assetBaseUrl).toBe("https://res.cloudinary.com");
  });

  it("rejects invalid public URLs, unsupported protocols, and embedded credentials", () => {
    expect(() =>
      parsePublicConfig("storefront", { NEXT_PUBLIC_APP_URL: "not-a-url" }),
    ).toThrow(ConfigValidationError);

    expect(() =>
      parsePublicConfig("admin", {
        NEXT_PUBLIC_APP_URL: "ftp://admin.okmartnow.com",
      }),
    ).toThrow(ConfigValidationError);

    expect(() =>
      parsePublicConfig("storefront", {
        NEXT_PUBLIC_APP_URL: "https://okmartnow.com",
        NEXT_PUBLIC_ASSET_BASE_URL: "https://user:secretpass@cdn.okmartnow.com",
      }),
    ).toThrow(ConfigValidationError);
  });

  it("reports unconfigured optional future services without throwing", () => {
    const statuses = getAllServiceStatuses({});
    expect(statuses).toHaveLength(5);
    for (const status of statuses) {
      expect(status.configured).toBe(false);
      expect(status.invalidOrMissingKeys.length).toBeGreaterThan(0);
    }
    expect(getRuntimeEnvironment({})).toBe("development");
    expect(getRuntimeEnvironment({ NODE_ENV: "production" })).toBe(
      "production",
    );
    expect(getRuntimeEnvironment({ NODE_ENV: "invalid" })).toBe("development");
  });

  it("accepts complete valid service configurations when requested", () => {
    const env = {
      DATABASE_URL: "postgresql://dbuser:dbpass@ep-cool.neon.tech/okmart",
      BETTER_AUTH_SECRET: "a".repeat(32),
      BETTER_AUTH_URL: "https://okmartnow.com",
      GOOGLE_CLIENT_ID: "google-client-id",
      GOOGLE_CLIENT_SECRET: "google-client-secret",
      APP_ENCRYPTION_KEY: "b".repeat(32),
      CLOUDINARY_CLOUD_NAME: "okmart-cloud",
      CLOUDINARY_API_KEY: "cloud-key",
      CLOUDINARY_API_SECRET: "cloud-secret",
      RAZORPAY_KEY_ID: "rzp_key_id",
      RAZORPAY_KEY_SECRET: "rzp_key_secret",
      RAZORPAY_WEBHOOK_SECRET: "rzp_webhook_secret",
    };

    expect(getDatabaseConfig(env).DATABASE_URL).toContain("postgresql://");
    expect(getAuthConfig(env).BETTER_AUTH_URL).toBe("https://okmartnow.com");
    expect(getEncryptionConfig(env).APP_ENCRYPTION_KEY).toHaveLength(32);
    expect(getCloudinaryConfig(env).CLOUDINARY_CLOUD_NAME).toBe("okmart-cloud");
    expect(getRazorpayConfig(env).RAZORPAY_KEY_ID).toBe("rzp_key_id");
    expect(getServiceStatus("database", env).configured).toBe(true);
  });

  it("rejects incomplete required service credentials with sanitized errors (no secret leaks)", () => {
    const secretSentinel = "SUPER_SECRET_SENTINEL_987654321";

    let authError: unknown;
    try {
      getAuthConfig({
        BETTER_AUTH_SECRET: "short",
        BETTER_AUTH_URL: "https://okmartnow.com",
        GOOGLE_CLIENT_ID: secretSentinel,
      });
    } catch (err) {
      authError = err;
    }

    expect(authError).toBeInstanceOf(ConfigValidationError);
    const typedAuthErr = authError as ConfigValidationError;
    expect(typedAuthErr.invalidKeys).toContain("BETTER_AUTH_SECRET");
    expect(typedAuthErr.invalidKeys).toContain("GOOGLE_CLIENT_SECRET");
    expect(typedAuthErr.message).not.toContain(secretSentinel);

    let dbError: unknown;
    try {
      getDatabaseConfig({
        DATABASE_URL: `http://user:${secretSentinel}@badhost/db`,
      });
    } catch (err) {
      dbError = err;
    }

    expect(dbError).toBeInstanceOf(ConfigValidationError);
    expect((dbError as ConfigValidationError).message).not.toContain(
      secretSentinel,
    );
  });

  it("defines non-empty merchant settings separation and security invariants", () => {
    expect(MERCHANT_MANAGED_SETTINGS).toContain("themeConfiguration");
    expect(NON_DISABLEABLE_SECURITY_CONTROLS).toContain(
      "encryptionAtRestForMerchantSecrets",
    );
  });
});
