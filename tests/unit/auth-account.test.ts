import { beforeEach, describe, expect, it } from "vitest";
import {
  DEMO_AUTH_CONFIG,
  DEMO_SYNTHETIC_LINKED_METHODS,
  UNCONFIGURED_AUTH_CONFIG,
} from "../../apps/storefront/src/lib/data/demo-auth";
import {
  canUnlinkAuthMethod,
  evaluateResetTokenParam,
  hasAnyEnabledAuthProvider,
  isValidEmailAddress,
  isValidIndianMobile,
  isValidOtpFormat,
  normalizeIndianMobile,
  sanitizeReturnDestination,
  validatePasswordConfirmation,
  validatePasswordStrength,
  validateProfileDraft,
} from "../../apps/storefront/src/lib/auth/validation";
import {
  INITIAL_CUSTOMER_PREFERENCES,
  useStorefrontStore,
} from "../../apps/storefront/src/lib/state/storefront-store";

describe("B3.6 Customer Authentication Validation & Safety", () => {
  beforeEach(() => {
    useStorefrontStore.setState({
      cartItems: {},
      cartItemCount: 0,
      language: "en",
      customerPreferences: { ...INITIAL_CUSTOMER_PREFERENCES },
    });
    useStorefrontStore.getState().logoutCustomerSession();
  });

  it("validates and normalizes Indian mobile numbers", () => {
    expect(normalizeIndianMobile("+91 98000 00000")).toBe("9800000000");
    expect(normalizeIndianMobile("09800000000")).toBe("9800000000");
    expect(isValidIndianMobile("9800000000")).toBe(true);
    expect(isValidIndianMobile("+91 6123456789")).toBe(true);
    expect(isValidIndianMobile("5800000000")).toBe(false);
    expect(isValidIndianMobile("980000000")).toBe(false);
    expect(isValidIndianMobile("abc")).toBe(false);
  });

  it("validates email addresses, OTP codes, and password policies", () => {
    expect(isValidEmailAddress("demo.shopper@example.invalid")).toBe(true);
    expect(isValidEmailAddress("bad-email")).toBe(false);

    expect(isValidOtpFormat("123456", 6)).toBe(true);
    expect(isValidOtpFormat("12345", 6)).toBe(false);
    expect(isValidOtpFormat("12ab56", 6)).toBe(false);

    const weak = validatePasswordStrength(
      "abc",
      DEMO_AUTH_CONFIG.emailPassword,
    );
    expect(weak.valid).toBe(false);
    expect(weak.minLengthMet).toBe(false);

    const lettersOnly = validatePasswordStrength(
      "abcdefgh",
      DEMO_AUTH_CONFIG.emailPassword,
    );
    expect(lettersOnly.valid).toBe(false);
    expect(lettersOnly.letterAndNumberMet).toBe(false);

    const strong = validatePasswordStrength(
      "SamplePass1",
      DEMO_AUTH_CONFIG.emailPassword,
    );
    expect(strong.valid).toBe(true);
    expect(validatePasswordConfirmation("SamplePass1", "SamplePass1")).toBe(
      true,
    );
    expect(validatePasswordConfirmation("SamplePass1", "Mismatch1")).toBe(
      false,
    );
  });

  it("sanitizes internal return destinations and blocks open redirects", () => {
    expect(sanitizeReturnDestination("/checkout")).toBe("/checkout");
    expect(sanitizeReturnDestination("/account/addresses")).toBe(
      "/account/addresses",
    );
    expect(sanitizeReturnDestination("//evil.invalid/phish")).toBe("/account");
    expect(sanitizeReturnDestination("https://evil.invalid")).toBe("/account");
    expect(sanitizeReturnDestination("/\\evil.invalid")).toBe("/account");
    expect(sanitizeReturnDestination("/login?next=/account")).toBe("/account");
    expect(sanitizeReturnDestination("")).toBe("/account");
  });

  it("enforces provider gating, unconfigured fallback, reset tokens, and last-method unlink lock", () => {
    expect(hasAnyEnabledAuthProvider(DEMO_AUTH_CONFIG)).toBe(true);
    expect(hasAnyEnabledAuthProvider(UNCONFIGURED_AUTH_CONFIG)).toBe(false);
    expect(DEMO_AUTH_CONFIG.google.enabled).toBe(false);

    expect(evaluateResetTokenParam({})).toBe("missing");
    expect(evaluateResetTokenParam({ status: "expired" })).toBe("expired");
    expect(evaluateResetTokenParam({ token: "short" })).toBe("invalid");
    expect(evaluateResetTokenParam({ token: "valid-token-1234" })).toBe(
      "valid",
    );

    expect(
      canUnlinkAuthMethod(DEMO_SYNTHETIC_LINKED_METHODS, "email_password"),
    ).toBe(true);
    expect(
      canUnlinkAuthMethod(
        [{ provider: "mobile_otp", linked: true, verified: true }],
        "mobile_otp",
      ),
    ).toBe(false);
  });

  it("manages synthetic session transitions, address synchronization, and strict logout cleanup", () => {
    const store = useStorefrontStore.getState();

    // Marketing consent must never be preselected
    expect(store.customerPreferences.marketingEmailOptIn).toBe(false);
    expect(store.customerPreferences.marketingWhatsAppOptIn).toBe(false);

    // Guest cart item added prior to login
    store.addDemoCartItem({
      productId: "p-1",
      variantId: "v-1",
      slug: "demo-item",
      name: { en: "Demo Item", hi: "डेमो" },
      unitText: "500 g",
      sellingPricePaise: 4500,
      imageSrc: "/images/demo/prod-tomato.png",
    });

    // Activate synthetic demo session
    useStorefrontStore.getState().activateSyntheticDemoSession("mobile_otp");
    const authed = useStorefrontStore.getState();
    expect(authed.sessionStatus).toBe("authenticated");
    expect(authed.isDemoAuthenticated).toBe(true);
    expect(authed.customerProfile?.emailVerified).toBe(true);
    expect(authed.savedDemoAddresses.length).toBeGreaterThan(0);
    expect(authed.cartItemCount).toBe(1);

    // Updating profile draft changes display name/language without clearing verification state
    expect(
      validateProfileDraft({
        fullName: "Updated Demo Name",
        preferredLanguage: "hi",
      }).valid,
    ).toBe(true);
    authed.updateCustomerProfileDraft({
      fullName: "Updated Demo Name",
      preferredLanguage: "hi",
    });
    expect(useStorefrontStore.getState().customerProfile?.fullName).toBe(
      "Updated Demo Name",
    );
    expect(useStorefrontStore.getState().language).toBe("hi");

    // Deleting selected address clears checkoutAddress cleanly
    const selectedAddrId = useStorefrontStore.getState().checkoutAddress?.id;
    expect(selectedAddrId).toBeTruthy();
    if (selectedAddrId) {
      useStorefrontStore.getState().deleteDemoAddress(selectedAddrId);
    }
    expect(useStorefrontStore.getState().checkoutAddress).toBeNull();

    // Session expiration disables isDemoAuthenticated cleanly
    useStorefrontStore.getState().setSessionStatus("expired");
    expect(useStorefrontStore.getState().isDemoAuthenticated).toBe(false);
    expect(useStorefrontStore.getState().sessionStatus).toBe("expired");

    // Logout clears all private customer & checkout identity state while preserving guest cart & language
    useStorefrontStore.getState().setUtrReference("412345678901");
    useStorefrontStore.getState().logoutCustomerSession();
    const loggedOut = useStorefrontStore.getState();
    expect(loggedOut.sessionStatus).toBe("guest");
    expect(loggedOut.customerProfile).toBeNull();
    expect(loggedOut.savedDemoAddresses).toEqual([]);
    expect(loggedOut.checkoutAddress).toBeNull();
    expect(loggedOut.utrReference).toBe("");
    expect(loggedOut.cartItemCount).toBe(1);
    expect(loggedOut.language).toBe("hi");
  });
});
