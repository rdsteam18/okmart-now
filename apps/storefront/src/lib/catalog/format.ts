import type { StorefrontLocale } from "../i18n/dictionary";
import type { LocalizedText, Product, ProductVariant } from "./types";

export const FALLBACK_PRODUCT_IMAGE = "/images/demo/fallback-product.png";

const INR_WHOLE_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INR_DECIMAL_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function isValidPaise(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function formatInrFromPaise(paise: number): string {
  if (!isValidPaise(paise)) {
    return "₹0";
  }
  const rupees = paise / 100;
  return paise % 100 === 0
    ? INR_WHOLE_FORMATTER.format(rupees)
    : INR_DECIMAL_FORMATTER.format(rupees);
}

/**
 * Returns an integer discount percentage (1..99) only when MRP is strictly
 * greater than sellingPrice and both are positive integers.
 */
export function calculateDiscountPercent(
  sellingPricePaise: number,
  mrpPaise?: number,
): number | null {
  if (
    !isValidPaise(sellingPricePaise) ||
    sellingPricePaise <= 0 ||
    !isValidPaise(mrpPaise) ||
    mrpPaise <= sellingPricePaise
  ) {
    return null;
  }
  const pct = Math.round(((mrpPaise - sellingPricePaise) / mrpPaise) * 100);
  return pct >= 1 && pct < 100 ? pct : null;
}

export function getLocalizedText(
  text: LocalizedText | undefined,
  locale: StorefrontLocale,
  fallback = "",
): string {
  if (!text) return fallback;
  const candidate = locale === "hi" ? text.hi : text.en;
  if (typeof candidate === "string" && candidate.trim().length > 0) {
    return candidate.trim();
  }
  return text.en?.trim() || fallback;
}

export function sanitizeImageSrc(
  value: unknown,
  fallback = FALLBACK_PRODUCT_IMAGE,
): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 512) return fallback;
  if (/[\s<>'"`\\]/.test(trimmed)) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("https://")) return trimmed;
  return fallback;
}

export function getActiveVariant(product: Product): ProductVariant | undefined {
  return (
    product.variants.find((v) => v.id === product.defaultVariantId) ??
    product.variants[0]
  );
}

export function isVariantAvailable(
  variant: ProductVariant | undefined,
): boolean {
  if (!variant) return false;
  return (
    variant.availability.inStock &&
    variant.availability.stockStatus !== "out_of_stock" &&
    isValidPaise(variant.pricing.sellingPricePaise) &&
    variant.pricing.sellingPricePaise > 0
  );
}
