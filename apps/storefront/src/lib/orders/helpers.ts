import type { Product } from "../catalog/types";
import { calculateWeightedEstimatedPricePaise } from "../catalog/format";
import { isProductAvailable } from "../catalog/query";
import type { AddDemoCartInput } from "../state/storefront-store";
import type {
  BuyAgainItemOutcome,
  BuyAgainSummary,
  OrderDateFilter,
  OrderFilterCategory,
  OrderItemSnapshot,
  OrderModuleConfig,
  OrderRecord,
  OrderStatus,
  ReturnRequestItemInput,
  SubstitutionProposal,
} from "./types";

const CANCELLABLE_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "placed",
  "awaiting_verification",
  "accepted",
  "picking",
  "packing",
]);

const ACTIVE_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "placed",
  "awaiting_verification",
  "accepted",
  "picking",
  "packing",
  "ready",
  "out_for_delivery",
]);

export function isActiveOrderStatus(status: OrderStatus): boolean {
  return ACTIVE_ORDER_STATUSES.has(status);
}

export function canCancelOrder(
  order: OrderRecord,
  config: OrderModuleConfig,
): boolean {
  if (!config.cancellationEnabled || !order.policy.cancellationAllowed) {
    return false;
  }
  if (
    order.cancellationRequest &&
    (order.cancellationRequest.status === "pending" ||
      order.cancellationRequest.status === "approved")
  ) {
    return false;
  }
  return CANCELLABLE_ORDER_STATUSES.has(order.status);
}

export function getReturnableQuantity(item: OrderItemSnapshot): number {
  if (!item.eligibleForReturn) return 0;
  return Math.max(0, item.fulfilledQuantity - item.previouslyReturnedQuantity);
}

export function hasAnyReturnableItems(order: OrderRecord): boolean {
  return order.items.some((item) => getReturnableQuantity(item) > 0);
}

export function canRequestOrderReturn(
  order: OrderRecord,
  config: OrderModuleConfig,
): boolean {
  if (!config.returnsEnabled || !order.policy.returnAllowed) return false;
  if (order.status !== "delivered") return false;
  return hasAnyReturnableItems(order);
}

export function validateReturnSelection(params: {
  order: OrderRecord;
  config: OrderModuleConfig;
  requestedItems: ReturnRequestItemInput[];
}): {
  valid: boolean;
  errorCode?: "disabled" | "ineligible" | "empty" | "invalid_qty";
} {
  const { order, config, requestedItems } = params;
  if (!config.returnsEnabled) {
    return { valid: false, errorCode: "disabled" };
  }
  if (!canRequestOrderReturn(order, config)) {
    return { valid: false, errorCode: "ineligible" };
  }
  if (requestedItems.length === 0) {
    return { valid: false, errorCode: "empty" };
  }

  const seenIds = new Set<string>();
  for (const entry of requestedItems) {
    if (seenIds.has(entry.orderItemId)) {
      return { valid: false, errorCode: "invalid_qty" };
    }
    seenIds.add(entry.orderItemId);

    const item = order.items.find((i) => i.id === entry.orderItemId);
    if (!item) return { valid: false, errorCode: "invalid_qty" };
    const maxQty = getReturnableQuantity(item);
    if (
      !Number.isInteger(entry.quantity) ||
      entry.quantity <= 0 ||
      entry.quantity > maxQty
    ) {
      return { valid: false, errorCode: "invalid_qty" };
    }
    if (!entry.reasonCode.trim()) {
      return { valid: false, errorCode: "invalid_qty" };
    }
  }

  return { valid: true };
}

export function canRespondToSubstitution(
  proposal: SubstitutionProposal,
  config: OrderModuleConfig,
): boolean {
  return config.substitutionEnabled && proposal.status === "pending";
}

export function filterAndPaginateOrders(params: {
  orders: OrderRecord[];
  query?: string;
  category?: OrderFilterCategory;
  dateFilter?: OrderDateFilter;
  page?: number;
  pageSize?: number;
}): {
  orders: OrderRecord[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
} {
  const query = (params.query ?? "").trim().toLowerCase();
  const category = params.category ?? "all";
  const dateFilter = params.dateFilter ?? "all";
  const pageSize = Math.min(20, Math.max(1, params.pageSize ?? 5));

  const filtered = params.orders.filter((order) => {
    if (query) {
      const refMatch = order.orderReference.toLowerCase().includes(query);
      const itemMatch = order.items.some(
        (item) =>
          item.historicalName.en.toLowerCase().includes(query) ||
          (item.historicalName.hi?.toLowerCase().includes(query) ?? false),
      );
      if (!refMatch && !itemMatch) return false;
    }

    if (category === "active" && !isActiveOrderStatus(order.status)) {
      return false;
    }
    if (category === "delivered" && order.status !== "delivered") {
      return false;
    }
    if (
      category === "cancelled" &&
      order.status !== "cancelled" &&
      order.status !== "rejected"
    ) {
      return false;
    }
    if (category === "returns" && order.returnRequests.length === 0) {
      return false;
    }

    if (dateFilter !== "all" && order.recentBucket !== dateFilter) {
      return false;
    }

    return true;
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(totalPages, Math.max(1, params.page ?? 1));
  const start = (safePage - 1) * pageSize;

  return {
    orders: filtered.slice(start, start + pageSize),
    totalCount,
    totalPages,
    page: safePage,
    pageSize,
  };
}

/**
 * Reconciles historical order items against the CURRENT catalog (never reusing historical prices).
 * Never substitutes discontinued variants silently.
 */
export function reconcileBuyAgainItems(params: {
  order: OrderRecord;
  productsById: Record<string, Product>;
  isDemoMode: boolean;
}): {
  summary: BuyAgainSummary;
  cartAdditions: Array<{ input: AddDemoCartInput; quantity: number }>;
} {
  const { order, productsById, isDemoMode } = params;
  const outcomes: BuyAgainItemOutcome[] = [];
  const cartAdditions: Array<{ input: AddDemoCartInput; quantity: number }> =
    [];

  if (!isDemoMode) {
    return {
      summary: {
        orderId: order.id,
        orderReference: order.orderReference,
        outcomes: [],
        addedCount: 0,
        skippedCount: order.items.length,
      },
      cartAdditions: [],
    };
  }

  for (const item of order.items) {
    const requestedQty = Math.max(1, item.requestedQuantity);
    const liveProduct = productsById[item.productId];

    if (
      !liveProduct ||
      liveProduct.visible === false ||
      !isProductAvailable(liveProduct)
    ) {
      outcomes.push({
        status: "unavailable_product",
        productId: item.productId,
        variantId: item.variantId,
        name: item.historicalName,
        historicalPricePaise: item.historicalUnitPricePaise,
        requestedQty,
        addedQty: 0,
      });
      continue;
    }

    const liveVariant = liveProduct.variants.find(
      (v) => v.id === item.variantId,
    );
    if (!liveVariant) {
      outcomes.push({
        status: "discontinued_variant",
        productId: item.productId,
        variantId: item.variantId,
        name: item.historicalName,
        historicalPricePaise: item.historicalUnitPricePaise,
        requestedQty,
        addedQty: 0,
      });
      continue;
    }

    if (!liveVariant.availability.inStock) {
      outcomes.push({
        status: "unavailable_product",
        productId: item.productId,
        variantId: item.variantId,
        name: liveProduct.name,
        historicalPricePaise: item.historicalUnitPricePaise,
        requestedQty,
        addedQty: 0,
      });
      continue;
    }

    const currentPricePaise = liveVariant.pricing.sellingPricePaise;
    const cappedQty = Math.min(20, requestedQty);
    const qtyAdjusted = cappedQty !== requestedQty;
    const priceChanged = currentPricePaise !== item.historicalUnitPricePaise;

    const effectiveGrams =
      liveProduct.saleType === "weighted" && liveProduct.weightConfig
        ? liveProduct.weightConfig.defaultGrams
        : undefined;
    const weightedEst =
      effectiveGrams !== undefined && liveProduct.weightConfig
        ? calculateWeightedEstimatedPricePaise(
            currentPricePaise,
            liveProduct.weightConfig.unitGrams,
            effectiveGrams,
          )
        : null;
    const cartUnitPrice = weightedEst ?? currentPricePaise;

    cartAdditions.push({
      quantity: cappedQty,
      input: {
        productId: liveProduct.id,
        variantId: liveVariant.id,
        slug: liveProduct.slug,
        name: liveProduct.name,
        unitText: liveVariant.unitText,
        sellingPricePaise: cartUnitPrice,
        imageSrc: liveVariant.image?.src ?? liveProduct.image.src,
        requestedGrams: effectiveGrams,
        estimatedTotalPaise:
          effectiveGrams !== undefined ? cartUnitPrice : undefined,
      },
    });

    outcomes.push({
      status: qtyAdjusted
        ? "quantity_adjusted"
        : priceChanged
          ? "price_changed"
          : "added",
      productId: liveProduct.id,
      variantId: liveVariant.id,
      name: liveProduct.name,
      historicalPricePaise: item.historicalUnitPricePaise,
      currentPricePaise,
      requestedQty,
      addedQty: cappedQty,
    });
  }

  return {
    summary: {
      orderId: order.id,
      orderReference: order.orderReference,
      outcomes,
      addedCount: cartAdditions.length,
      skippedCount: outcomes.length - cartAdditions.length,
    },
    cartAdditions,
  };
}
