import { describe, expect, it } from "vitest";
import {
  ADMIN_THEME_CONFIG,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
  DEFAULT_THEME_CONFIG,
  STOREFRONT_THEME_CONFIG,
} from "../../packages/ui/src/theme/defaults";
import {
  getContrastForeground,
  resolveThemeConfig,
  sanitizeAssetRef,
  sanitizeBorderRadius,
  sanitizeFontOption,
  sanitizeHexColor,
  sanitizeStorageKey,
  sanitizeStoreName,
  sanitizeThemeMode,
} from "../../packages/ui/src/theme/schema";

describe("@okmart/ui theme configuration", () => {
  it("accepts valid white-label theme overrides and normalizes hex casing", () => {
    const config = resolveThemeConfig({
      storeName: "Fresh Mart Express",
      primaryColor: "#059669",
      secondaryColor: "#f59e0b",
      lightPalette: {
        background: "#ecfdf5",
        surface: "#ffffff",
        foreground: "#111827",
      },
      darkPalette: {
        background: "#0b1310",
        surface: "#15221d",
        foreground: "#f8fafc",
        primary: "#34d399",
      },
      logoRef: "/brand/logo.svg",
      faviconRef: "https://cdn.example.com/favicon.ico",
      borderRadius: 14,
      font: "system",
      defaultMode: "dark",
      storageKey: "fresh-mart-theme",
    });

    expect(config.storeName).toBe("Fresh Mart Express");
    expect(config.primaryColor).toBe("#059669");
    expect(config.secondaryColor).toBe("#F59E0B");
    expect(config.lightPalette.background).toBe("#ECFDF5");
    expect(config.darkPalette.primary).toBe("#34D399");
    expect(config.logoRef).toBe("/brand/logo.svg");
    expect(config.faviconRef).toBe("https://cdn.example.com/favicon.ico");
    expect(config.borderRadius).toBe(14);
    expect(config.font).toBe("system");
    expect(config.defaultMode).toBe("dark");
    expect(config.storageKey).toBe("fresh-mart-theme");
  });

  it("rejects invalid color strings and falls back safely", () => {
    expect(sanitizeHexColor("red", "#047857")).toBe("#047857");
    expect(sanitizeHexColor("#12345", "#047857")).toBe("#047857");
    expect(sanitizeHexColor("javascript:alert(1)", "#047857")).toBe("#047857");
    expect(sanitizeHexColor(null, "#047857")).toBe("#047857");

    const resolved = resolveThemeConfig({
      primaryColor: "rgb(0,0,0);background:url(evil)",
      secondaryColor: "<script>",
    });
    expect(resolved.primaryColor).toBe(DEFAULT_LIGHT_PALETTE.primary);
    expect(resolved.secondaryColor).toBe(DEFAULT_LIGHT_PALETTE.secondary);
  });

  it("rejects unsafe or malformed asset URLs", () => {
    expect(sanitizeAssetRef("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeAssetRef("data:text/html,<script>")).toBeUndefined();
    expect(sanitizeAssetRef("//evil.example.com/a.png")).toBeUndefined();
    expect(
      sanitizeAssetRef("http://insecure.example.com/a.png"),
    ).toBeUndefined();
    expect(sanitizeAssetRef("/assets/logo.png;color:red")).toBeUndefined();
    expect(sanitizeAssetRef("   ")).toBeUndefined();
    expect(sanitizeAssetRef("/images/logo.png")).toBe("/images/logo.png");
    expect(sanitizeAssetRef("https://cdn.okmartnow.com/logo.png")).toBe(
      "https://cdn.okmartnow.com/logo.png",
    );
  });

  it("clamps border radius within 0..24 and handles invalid values", () => {
    expect(sanitizeBorderRadius(-10)).toBe(0);
    expect(sanitizeBorderRadius(999)).toBe(24);
    expect(sanitizeBorderRadius(11.6)).toBe(12);
    expect(sanitizeBorderRadius(Number.NaN, 12)).toBe(12);
    expect(sanitizeBorderRadius("16" as unknown as number, 12)).toBe(12);
  });

  it("falls back safely for invalid store names, modes, fonts, and storage keys", () => {
    expect(sanitizeStoreName("<script>alert(1)</script>", "OKmart Now")).toBe(
      "OKmart Now",
    );
    expect(sanitizeStorageKey("bad key!;", "okmart-theme")).toBe(
      "okmart-theme",
    );
    expect(sanitizeThemeMode("invalid", "system")).toBe("system");
    expect(sanitizeFontOption("comic-sans", "inter-noto")).toBe("inter-noto");

    const defaults = resolveThemeConfig();
    expect(defaults).toEqual(DEFAULT_THEME_CONFIG);
    expect(defaults.darkPalette).toEqual(DEFAULT_DARK_PALETTE);
  });

  it("computes accessible foreground contrast for light and dark brand colors", () => {
    expect(getContrastForeground("#047857")).toBe("#FFFFFF");
    expect(getContrastForeground("#FBBF24")).toBe("#18251F");
    expect(getContrastForeground("#6EE7B7")).toBe("#18251F");
    expect(getContrastForeground("#101816")).toBe("#FFFFFF");
    expect(getContrastForeground("invalid-hex")).toBe("#FFFFFF");
  });

  it("uses independent storage keys for storefront and admin", () => {
    expect(STOREFRONT_THEME_CONFIG.storageKey).toBe("okmart-storefront-theme");
    expect(ADMIN_THEME_CONFIG.storageKey).toBe("okmart-admin-theme");
    expect(STOREFRONT_THEME_CONFIG.storageKey).not.toBe(
      ADMIN_THEME_CONFIG.storageKey,
    );
  });
});
