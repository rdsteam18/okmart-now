import { describe, expect, it } from "vitest";
import {
  getStorefrontShellConfig,
  sanitizeStorefrontHref,
} from "../../apps/storefront/src/lib/config/storefront-config";
import { getStorefrontDictionary } from "../../apps/storefront/src/lib/i18n/dictionary";
import { isValidIndianPincode } from "../../apps/storefront/src/lib/state/storefront-store";

describe("Storefront shell adapters and helpers", () => {
  it("validates safe storefront links and rejects unsafe schemes", () => {
    expect(sanitizeStorefrontHref("/categories")).toBe("/categories");
    expect(sanitizeStorefrontHref("https://okmartnow.com/about")).toBe(
      "https://okmartnow.com/about",
    );
    expect(sanitizeStorefrontHref("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeStorefrontHref("//evil.example.com")).toBeUndefined();
    expect(
      sanitizeStorefrontHref("http://insecure.example.com"),
    ).toBeUndefined();
    expect(sanitizeStorefrontHref("   ")).toBeUndefined();
  });

  it("provides temporary storefront shell config without fabricated contact/social entries", () => {
    const config = getStorefrontShellConfig();
    expect(config.isTemporaryDevAdapter).toBe(true);
    expect(config.storeName).toBe("OKmart Now");
    expect(config.logoRef).toBeUndefined();
    expect(config.primaryNav.map((n) => n.href)).toEqual([
      "/",
      "/categories",
      "/offers",
      "/brands",
    ]);
    expect(config.socialLinks).toEqual([]);
    expect(config.contact.supportPhone).toBeUndefined();
    expect(config.contact.supportEmail).toBeUndefined();
  });

  it("validates 6-digit pincodes", () => {
    expect(isValidIndianPincode("400001")).toBe(true);
    expect(isValidIndianPincode(" 560001 ")).toBe(true);
    expect(isValidIndianPincode("000001")).toBe(false);
    expect(isValidIndianPincode("40001")).toBe(false);
    expect(isValidIndianPincode("40000a")).toBe(false);
  });

  it("provides English and Hindi translation dictionaries", () => {
    const en = getStorefrontDictionary("en");
    const hi = getStorefrontDictionary("hi");
    expect(en.nav.home).toBe("Home");
    expect(hi.nav.home).toBe("होम");
    expect(en.nav.categories).not.toBe(hi.nav.categories);
    expect(en.cart.emptyTitle.length).toBeGreaterThan(0);
    expect(hi.cart.emptyTitle.length).toBeGreaterThan(0);
  });
});
