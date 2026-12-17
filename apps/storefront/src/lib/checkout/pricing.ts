import {
  calculateSavingsPaise,
  calculateWeightedEstimatedPricePaise,
  getActiveVariant,
  isValidPaise,
  isVariantAvailable,
} from "../catalog/format";
import type { Product } from "../catalog/types";
import type { DemoCartItem } from "../state/storefront-store";
import { applyValidatedCoupons } from "./coupons";
import type {
  BillSummary,
  CheckoutMerchantConfig,
  CouponDefinition,
  FulfillmentMethod,
  ResolvedCartLine,
  SubstitutionPreference,
} from "./types";

export function resolveCartLines(params: {
  cartItems: Record<string, DemoCartItem>;
  productsById: Record<string, Product>;
  isDemoMode: boolean;
  substitutions: Record<string, SubstitutionPreference>;
}): ResolvedCartLine[] {
  const { cartItems, productsById, isDemoMode, substitutions } = params;
  const result: ResolvedCartLine[] = [];

  for (const item of Object.values(cartItems)) {
    const product = isDemoMode ? productsById[item.productId] : undefined;
    const substitution = substitutions[item.key] ?? "contact_me";

    if (!isDemoMode || !product || product.visible === false) {
      result.push({
        key: item.key,
        productId: item.productId,
        variantId: item.variantId,
        slug: item.slug,
        name: item.name,
        unitText: item.unitText,
        snapshotUnitPricePaise: item.sellingPricePaise,
        currentUnitPricePaise: item.sellingPricePaise,
        imageSrc: item.imageSrc,
        quantity: item.quantity,
        isWeighted: typeof item.requestedGrams === "number",
        requestedGrams: item.requestedGrams,
        status: "unavailable_product",
        lineSubtotalPaise: 0,
        lineMrpSavingsPaise: 0,
        substitution,
      });
      continue;
    }

    const variant = product.variants.find((v) => v.id === item.variantId);
    if (!variant) {
      const fallbackVariant = getActiveVariant(product);
      result.push({
        key: item.key,
        productId: item.productId,
        variantId: item.variantId,
        slug: product.slug,
        categorySlug: product.categorySlug,
        name: product.name,
        unitText: item.unitText,
        snapshotUnitPricePaise: item.sellingPricePaise,
        currentUnitPricePaise:
          fallbackVariant?.pricing.sellingPricePaise ?? item.sellingPricePaise,
        imageSrc: item.imageSrc,
        quantity: item.quantity,
        isWeighted: typeof item.requestedGrams === "number",
        requestedGrams: item.requestedGrams,
        status: "missing_variant",
        lineSubtotalPaise: 0,
        lineMrpSavingsPaise: 0,
        substitution,
      });
      continue;
    }

    const available = isVariantAvailable(variant);
    const isWeighted =
      product.saleType === "weighted" &&
      Boolean(product.weightConfig) &&
      typeof item.requestedGrams === "number";

    const currentUnitPricePaise =
      isWeighted && product.weightConfig && item.requestedGrams
        ? (calculateWeightedEstimatedPricePaise(
            variant.pricing.sellingPricePaise,
            product.weightConfig.unitGrams,
            item.requestedGrams,
          ) ?? variant.pricing.sellingPricePaise)
        : variant.pricing.sellingPricePaise;

    const currentMrpPaise =
      isWeighted &&
      product.weightConfig &&
      item.requestedGrams &&
      variant.pricing.mrpPaise
        ? (calculateWeightedEstimatedPricePaise(
            variant.pricing.mrpPaise,
            product.weightConfig.unitGrams,
            item.requestedGrams,
          ) ?? undefined)
        : variant.pricing.mrpPaise;

    const status = !available
      ? "out_of_stock"
      : currentUnitPricePaise !== item.sellingPricePaise
        ? "price_changed"
        : variant.availability.stockStatus === "low_stock"
          ? "low_stock"
          : "available";

    const unitSavings =
      calculateSavingsPaise(currentUnitPricePaise, currentMrpPaise) ?? 0;

    result.push({
      key: item.key,
      productId: product.id,
      variantId: variant.id,
      slug: product.slug,
      categorySlug: product.categorySlug,
      name: product.name,
      unitText: item.unitText,
      snapshotUnitPricePaise: item.sellingPricePaise,
      currentUnitPricePaise,
      currentMrpPaise,
      imageSrc: item.imageSrc,
      quantity: item.quantity,
      isWeighted,
      requestedGrams: item.requestedGrams,
      status,
      lineSubtotalPaise: available ? currentUnitPricePaise * item.quantity : 0,
      lineMrpSavingsPaise: available ? unitSavings * item.quantity : 0,
      substitution,
    });
  }

  return result;
}

export function isLineOrderable(line: ResolvedCartLine): boolean {
  return (
    line.status === "available" ||
    line.status === "low_stock" ||
    line.status === "price_changed"
  );
}

export function hasUnresolvedCartIssues(lines: ResolvedCartLine[]): boolean {
  return lines.some((l) => !isLineOrderable(l));
}

export function calculateBillSummary(params: {
  lines: ResolvedCartLine[];
  couponCatalog: CouponDefinition[];
  appliedCouponCodes: string[];
  config: CheckoutMerchantConfig;
  fulfillmentMethod: FulfillmentMethod;
  zoneDeliveryFeePaise: number;
}): BillSummary {
  const {
    lines,
    couponCatalog,
    appliedCouponCodes,
    config,
    fulfillmentMethod,
    zoneDeliveryFeePaise,
  } = params;

  let itemCount = 0;
  let availableItemCount = 0;
  let subtotalPaise = 0;
  let mrpSavingsPaise = 0;

  for (const line of lines) {
    itemCount += line.quantity;
    if (isLineOrderable(line)) {
      availableItemCount += line.quantity;
      subtotalPaise += line.lineSubtotalPaise;
      mrpSavingsPaise += line.lineMrpSavingsPaise;
    }
  }

  const { appliedCoupons, totalDiscountPaise } = applyValidatedCoupons({
    codes: appliedCouponCodes,
    couponCatalog,
    lines: lines.filter(isLineOrderable),
    isDemoMode: config.isDemoConfig,
  });

  const safeDiscountPaise = Math.min(subtotalPaise, totalDiscountPaise);
  const netAfterCoupon = Math.max(0, subtotalPaise - safeDiscountPaise);

  const threshold = config.freeDeliveryThresholdPaise;
  const hasFreeDeliveryThreshold =
    typeof threshold === "number" && isValidPaise(threshold) && threshold > 0;

  const isFreeDeliveryMet =
    hasFreeDeliveryThreshold && subtotalPaise >= threshold;

  let deliveryFeePaise = 0;
  if (
    subtotalPaise > 0 &&
    fulfillmentMethod !== "pickup" &&
    !isFreeDeliveryMet
  ) {
    const baseZoneFee = isValidPaise(zoneDeliveryFeePaise)
      ? zoneDeliveryFeePaise
      : 0;
    const instantExtra =
      fulfillmentMethod === "instant" &&
      config.fulfillmentOptions.instant.enabled
        ? config.fulfillmentOptions.instant.extraFeePaise
        : 0;
    deliveryFeePaise = baseZoneFee + instantExtra;
  }

  const smallCartThreshold = config.smallCartThresholdPaise;
  const smallCartFeeCfg = config.smallCartFeePaise;
  const smallCartFeePaise =
    subtotalPaise > 0 &&
    typeof smallCartThreshold === "number" &&
    typeof smallCartFeeCfg === "number" &&
    subtotalPaise < smallCartThreshold
      ? smallCartFeeCfg
      : 0;

  const additionalFeePaise =
    subtotalPaise > 0 && config.additionalFee
      ? config.additionalFee.feePaise
      : 0;

  const estimatedPayablePaise = Math.max(
    0,
    netAfterCoupon + deliveryFeePaise + smallCartFeePaise + additionalFeePaise,
  );

  const amountNeededForFreeDeliveryPaise =
    hasFreeDeliveryThreshold && fulfillmentMethod !== "pickup"
      ? Math.max(0, threshold - subtotalPaise)
      : undefined;

  return {
    itemCount,
    availableItemCount,
    subtotalPaise,
    mrpSavingsPaise,
    couponDiscountPaise: safeDiscountPaise,
    deliveryFeePaise,
    smallCartFeePaise,
    additionalFeePaise,
    estimatedPayablePaise,
    freeDeliveryThresholdPaise:
      hasFreeDeliveryThreshold && fulfillmentMethod !== "pickup"
        ? threshold
        : undefined,
    amountNeededForFreeDeliveryPaise,
    appliedCoupons,
  };
}
