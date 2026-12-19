"use client";
import { useFeatures } from "@okmart/ui/features";

import Link from "next/link";
import { Alert, AlertDescription, Button } from "@okmart/ui";
import { ProductGrid } from "@/components/catalog/product-grid";
import type { Product } from "@/lib/catalog/types";
import {
  calculateBillSummary,
  hasUnresolvedCartIssues,
  isLineOrderable,
  resolveCartLines,
} from "@/lib/checkout/pricing";
import { evaluateServiceability } from "@/lib/checkout/serviceability";
import type {
  CheckoutMerchantConfig,
  CouponDefinition,
} from "@/lib/checkout/types";
import { getCartRecommendationProducts } from "@/lib/data/demo-checkout";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { BillSummaryCard } from "./bill-summary-card";
import { CartItemsList } from "./cart-items-list";
import { CouponPanel } from "./coupon-panel";
import { FreeDeliveryProgress } from "./free-delivery-progress";

interface CartPageViewProps {
  isDemoMode: boolean;
  config: CheckoutMerchantConfig;
  coupons: CouponDefinition[];
  allProducts: Product[];
  productsById: Record<string, Product>;
}

export function CartPageView({
  isDemoMode,
  config,
  coupons,
  allProducts,
  productsById,
}: CartPageViewProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const appliedCoupons = useStorefrontStore((s) => s.appliedCoupons);
  const itemSubstitutions = useStorefrontStore((s) => s.itemSubstitutions);
  const outOfStockAcknowledged = useStorefrontStore(
    (s) => s.outOfStockAcknowledged,
  );
  const fulfillmentMethod = useStorefrontStore((s) => s.fulfillmentMethod);
  const location = useStorefrontStore((s) => s.location);
  const checkoutAddress = useStorefrontStore((s) => s.checkoutAddress);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const lines = hydrated
    ? resolveCartLines({
        cartItems,
        productsById,
        isDemoMode,
        substitutions: itemSubstitutions,
      })
    : [];

  const orderableLines = lines.filter(isLineOrderable);
  const unresolvedIssues = hasUnresolvedCartIssues(lines);
  const canProceed =
    isDemoMode &&
    orderableLines.length > 0 &&
    (!unresolvedIssues || outOfStockAcknowledged);

  const activePincode = checkoutAddress?.pincode ?? location?.pincode;
  const serviceability = evaluateServiceability({
    pincode: activePincode,
    fulfillmentMethod,
    subtotalPaise: orderableLines.reduce((s, l) => s + l.lineSubtotalPaise, 0),
    config,
  });

  const bill = calculateBillSummary({
    lines,
    couponCatalog: flags.coupons ? coupons : [],
    appliedCouponCodes: appliedCoupons,
    config,
    fulfillmentMethod,
    zoneDeliveryFeePaise: serviceability.deliveryFeePaise,
  });

  const recommended =
    flags.recommendations && config.recommendationsEnabled && isDemoMode
      ? getCartRecommendationProducts({
          allProducts,
          excludeProductIds: lines.map((l) => l.productId),
          preferredCategorySlugs: lines
            .map((l) => l.categorySlug)
            .filter((s): s is string => Boolean(s)),
          limit: 4,
        })
      : [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 pb-24 md:pb-8 lg:px-6">
      <header className="space-y-1 border-b border-[var(--okmart-border)] pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--okmart-fg)] sm:text-3xl">
          {dict.cartFull.pageTitle}
        </h1>
        <p className="text-sm text-[var(--okmart-muted-fg)]">
          {dict.cartFull.pageSubtitle}
        </p>
      </header>

      {!isDemoMode ? (
        <Alert variant="info">
          <AlertDescription>
            {dict.home.unconfiguredDescription}
          </AlertDescription>
        </Alert>
      ) : null}

      {lines.length === 0 ? (
        <CartItemsList
          lines={[]}
          emptyAction={
            <Button asChild variant="primary">
              <Link href="/">{dict.cart.continueShopping}</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <FreeDeliveryProgress
              thresholdPaise={bill.freeDeliveryThresholdPaise}
              subtotalPaise={bill.subtotalPaise}
            />
            <CartItemsList lines={lines} productsById={productsById} />
          </div>

          <div className="min-w-0 space-y-4 lg:sticky lg:top-32 lg:col-span-5">
            {flags.coupons && (
              <CouponPanel
                couponCatalog={coupons}
                appliedCoupons={bill.appliedCoupons}
                appliedCodes={appliedCoupons}
                orderableLines={orderableLines}
                isDemoMode={isDemoMode}
              />
            )}
            <BillSummaryCard bill={bill} config={config} />

            <div className="flex flex-col gap-2">
              {canProceed ? (
                <Button asChild variant="primary" className="min-h-11 w-full">
                  <Link href="/checkout">
                    {dict.cartFull.proceedToCheckout}
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  disabled
                  className="min-h-11 w-full"
                >
                  {dict.cartFull.proceedToCheckout}
                </Button>
              )}
              <Button asChild variant="outline" className="min-h-11 w-full">
                <Link href="/">{dict.cart.continueShopping}</Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {recommended.length > 0 ? (
        <section
          aria-label={dict.cartFull.recommendationsHeading}
          className="space-y-4 border-t border-[var(--okmart-border)] pt-6"
        >
          <h2 className="text-lg font-bold text-[var(--okmart-fg)]">
            {dict.cartFull.recommendationsHeading}
          </h2>
          <ProductGrid products={recommended} />
        </section>
      ) : null}
    </div>
  );
}
