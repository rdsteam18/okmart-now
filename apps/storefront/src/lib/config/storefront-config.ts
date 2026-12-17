import { sanitizeAssetRef, sanitizeStoreName } from "@okmart/ui";
import type {
  StorefrontDictionary,
  StorefrontLocale,
} from "../i18n/dictionary";

export interface StorefrontNavItem {
  id: keyof StorefrontDictionary["nav"];
  href: string;
}

export interface StorefrontFooterLink {
  id: keyof StorefrontDictionary["footer"]["links"];
  href: string;
}

export interface StorefrontSocialLink {
  label: string;
  href: string;
}

export interface StorefrontAnnouncementConfig {
  id: string;
  enabled: boolean;
  dismissible: boolean;
  message: string;
  href?: string;
  ctaLabel?: string;
}

export interface StorefrontContactInfo {
  supportEmail?: string;
  supportPhone?: string;
  cityLabel?: string;
}

export interface StorefrontFeatureFlags {
  announcementBar: boolean;
  locationSelector: boolean;
  search: boolean;
  languageSwitcher: boolean;
  themeToggle: boolean;
}

export interface StorefrontShellConfig {
  /** Temporary adapter flag; replaced by validated DB merchant settings in B4. */
  isTemporaryDevAdapter: true;
  storeName: string;
  logoRef?: string;
  aboutSummary: string;
  copyrightOwner: string;
  defaultLanguage: StorefrontLocale;
  announcement: StorefrontAnnouncementConfig;
  primaryNav: ReadonlyArray<StorefrontNavItem>;
  footerSupportLinks: ReadonlyArray<StorefrontFooterLink>;
  footerLegalLinks: ReadonlyArray<StorefrontFooterLink>;
  contact: StorefrontContactInfo;
  socialLinks: ReadonlyArray<StorefrontSocialLink>;
  features: StorefrontFeatureFlags;
  sampleLocationPresets: ReadonlyArray<{ pincode: string; label: string }>;
}

/**
 * Allows only relative app paths ("/...") or explicit https:// URLs without
 * control or script-injection characters.
 */
export function sanitizeStorefrontHref(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 256) return undefined;
  if (/[\s<>'"`\\]/.test(trimmed)) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("https://")) return trimmed;
  return undefined;
}

const RAW_DEV_STOREFRONT_CONFIG: StorefrontShellConfig = {
  isTemporaryDevAdapter: true,
  storeName: "OKmart Now",
  logoRef: undefined, // Pending final approved logo; falls back to text branding.
  aboutSummary:
    "White-label grocery commerce storefront shell developed by DJP TECH.",
  copyrightOwner: "DJP TECH",
  defaultLanguage: "en",
  announcement: {
    id: "b3-1-shell-notice",
    enabled: true,
    dismissible: true,
    message:
      "Storefront shell active — product catalog, pricing, and delivery checks will connect in upcoming phases.",
    href: "/about",
    ctaLabel: "Details",
  },
  primaryNav: [
    { id: "home", href: "/" },
    { id: "categories", href: "/categories" },
    { id: "offers", href: "/offers" },
    { id: "brands", href: "/brands" },
  ],
  footerSupportLinks: [
    { id: "about", href: "/about" },
    { id: "contact", href: "/contact" },
    { id: "faq", href: "/faq" },
  ],
  footerLegalLinks: [
    { id: "deliveryPolicy", href: "/delivery-policy" },
    { id: "returnPolicy", href: "/return-policy" },
    { id: "privacyPolicy", href: "/privacy-policy" },
    { id: "terms", href: "/terms" },
  ],
  // Left empty intentionally until merchant DB settings are configured (never fake contacts).
  contact: {},
  socialLinks: [],
  features: {
    announcementBar: true,
    locationSelector: true,
    search: true,
    languageSwitcher: true,
    themeToggle: true,
  },
  sampleLocationPresets: [
    { pincode: "400001", label: "Sample Area A (400001)" },
    { pincode: "560001", label: "Sample Area B (560001)" },
    { pincode: "110001", label: "Sample Area C (110001)" },
  ],
};

/**
 * Temporary development storefront configuration adapter.
 * Intended to be swapped for validated database-backed merchant settings in B4.
 */
export function getStorefrontShellConfig(): StorefrontShellConfig {
  const announcementHref = sanitizeStorefrontHref(
    RAW_DEV_STOREFRONT_CONFIG.announcement.href,
  );
  const validSocials = RAW_DEV_STOREFRONT_CONFIG.socialLinks
    .map((link) => {
      const safeHref = sanitizeStorefrontHref(link.href);
      return safeHref ? { label: link.label.trim(), href: safeHref } : null;
    })
    .filter((item): item is StorefrontSocialLink => item !== null);

  return {
    ...RAW_DEV_STOREFRONT_CONFIG,
    storeName: sanitizeStoreName(
      RAW_DEV_STOREFRONT_CONFIG.storeName,
      "OKmart Now",
    ),
    logoRef: sanitizeAssetRef(RAW_DEV_STOREFRONT_CONFIG.logoRef),
    announcement: {
      ...RAW_DEV_STOREFRONT_CONFIG.announcement,
      href: announcementHref,
    },
    socialLinks: validSocials,
  };
}
