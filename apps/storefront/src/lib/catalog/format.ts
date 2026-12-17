import type { StorefrontLocale } from "../i18n/dictionary";
import type {
  LocalizedText,
  Product,
  ProductImage,
  ProductVariant,
  WeightedProductConfig,
} from "./types";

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

export function calculateSavingsPaise(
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
  return mrpPaise - sellingPricePaise;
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

export function getActiveVariant(
  product: Product,
  requestedVariantId?: string | null,
): ProductVariant | undefined {
  if (typeof requestedVariantId === "string" && requestedVariantId.trim()) {
    const cleanId = requestedVariantId.trim();
    const explicit = product.variants.find((v) => v.id === cleanId);
    if (explicit) return explicit;
  }
  return (
    product.variants.find((v) => v.id === product.defaultVariantId) ??
    product.variants[0]
  );
}

/**
 * Resolves a validated variant only when the requested ID belongs to this
 * product; returns null if an explicit invalid variant ID was supplied.
 */
export function resolveRequestedVariant(
  product: Product,
  requestedVariantId?: string | null,
): { variant: ProductVariant | undefined; wasInvalidVariantId: boolean } {
  if (typeof requestedVariantId === "string" && requestedVariantId.trim()) {
    const cleanId = requestedVariantId.trim();
    const match = product.variants.find((v) => v.id === cleanId);
    if (match) {
      return { variant: match, wasInvalidVariantId: false };
    }
    return {
      variant: getActiveVariant(product),
      wasInvalidVariantId: true,
    };
  }
  return {
    variant: getActiveVariant(product),
    wasInvalidVariantId: false,
  };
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

/**
 * Computes unit-normalized display rate (e.g. "₹56 / kg" or "₹28 / 100 g")
 * purely from valid selling price and package size using integer arithmetic.
 */
export function calculateUnitPriceDisplay(
  sellingPricePaise: number,
  unitText: string,
): string | null {
  if (!isValidPaise(sellingPricePaise) || sellingPricePaise <= 0) {
    return null;
  }
  const match = unitText
    .trim()
    .toLowerCase()
    .match(/^(?:(\d+)\s*[x×]\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|l)$/i);
  if (!match) return null;

  const multiplier = match[1] ? Number(match[1]) : 1;
  const rawQty = Number(match[2]);
  const unit = match[3]?.toLowerCase();
  if (
    !Number.isFinite(multiplier) ||
    !Number.isFinite(rawQty) ||
    multiplier <= 0 ||
    rawQty <= 0
  ) {
    return null;
  }

  const totalUnits = multiplier * rawQty;

  if (unit === "kg") {
    const perKgPaise = Math.round(sellingPricePaise / totalUnits);
    return `${formatInrFromPaise(perKgPaise)} / kg`;
  }
  if (unit === "g") {
    const grams = totalUnits;
    if (grams >= 500) {
      const perKgPaise = Math.round((sellingPricePaise * 1000) / grams);
      return `${formatInrFromPaise(perKgPaise)} / kg`;
    }
    const per100gPaise = Math.round((sellingPricePaise * 100) / grams);
    return `${formatInrFromPaise(per100gPaise)} / 100 g`;
  }
  if (unit === "l") {
    const perLPaise = Math.round(sellingPricePaise / totalUnits);
    return `${formatInrFromPaise(perLPaise)} / L`;
  }
  if (unit === "ml") {
    const ml = totalUnits;
    if (ml >= 500) {
      const perLPaise = Math.round((sellingPricePaise * 1000) / ml);
      return `${formatInrFromPaise(perLPaise)} / L`;
    }
    const per100mlPaise = Math.round((sellingPricePaise * 100) / ml);
    return `${formatInrFromPaise(per100mlPaise)} / 100 ml`;
  }

  return null;
}

export function formatWeightLabel(grams: number): string {
  if (!Number.isFinite(grams) || grams <= 0) return "0 g";
  if (grams >= 1000 && grams % 100 === 0) {
    const kg = grams / 1000;
    return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
  }
  return `${Math.round(grams)} g`;
}

export function validateWeightedGrams(
  requestedGrams: unknown,
  config: WeightedProductConfig,
): number | null {
  if (
    typeof requestedGrams !== "number" ||
    !Number.isFinite(requestedGrams) ||
    !Number.isInteger(requestedGrams)
  ) {
    return null;
  }
  if (requestedGrams < config.minGrams || requestedGrams > config.maxGrams) {
    return null;
  }
  if (
    config.stepGrams > 0 &&
    (requestedGrams - config.minGrams) % config.stepGrams !== 0
  ) {
    return null;
  }
  return requestedGrams;
}

export function calculateWeightedEstimatedPricePaise(
  basePricePaise: number,
  baseUnitGrams: number,
  requestedGrams: number,
): number | null {
  if (
    !isValidPaise(basePricePaise) ||
    basePricePaise <= 0 ||
    !Number.isFinite(baseUnitGrams) ||
    baseUnitGrams <= 0 ||
    !Number.isFinite(requestedGrams) ||
    requestedGrams <= 0
  ) {
    return null;
  }
  return Math.round((basePricePaise * requestedGrams) / baseUnitGrams);
}

export function buildProductGalleryImages(
  product: Product,
  selectedVariant?: ProductVariant,
): ProductImage[] {
  const candidates: ProductImage[] = [];
  if (selectedVariant?.image) {
    candidates.push(selectedVariant.image);
  }
  candidates.push(product.image);
  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      candidates.push(img);
    }
  }

  const seenSrc = new Set<string>();
  const result: ProductImage[] = [];
  for (const img of candidates) {
    const safe = sanitizeImageSrc(img.src);
    if (!seenSrc.has(safe)) {
      seenSrc.add(safe);
      result.push({ ...img, src: safe });
    }
  }
  return result;
}
