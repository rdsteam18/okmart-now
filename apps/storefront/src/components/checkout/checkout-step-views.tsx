"use client";
import { useFeatures } from "@okmart/ui/features";

import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  EmptyState,
  ShoppingCart,
} from "@okmart/ui";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import {
  calculateBillSummary,
  hasUnresolvedCartIssues,
  isLineOrderable,
  resolveCartLines,
} from "@/lib/checkout/pricing";
import {
  evaluatePaymentMethods,
  evaluateServiceability,
  validateCheckoutStepPrerequisites,
} from "@/lib/checkout/serviceability";
import type { CheckoutAdapterData } from "@/lib/adapters/checkout-adapter";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AddressSection } from "./address-section";
import { CheckoutShell } from "./checkout-shell";
import { DeliverySection } from "./delivery-section";
import { PaymentSection } from "./payment-section";

export function useCheckoutComputedState(data: CheckoutAdapterData) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const cartItems = useStorefrontStore((s) => s.cartItems);
  const appliedCoupons = useStorefrontStore((s) => s.appliedCoupons);
  const itemSubstitutions = useStorefrontStore((s) => s.itemSubstitutions);
  const outOfStockAcknowledged = useStorefrontStore(
    (s) => s.outOfStockAcknowledged,
  );
  const isDemoAuthenticated = useStorefrontStore((s) => s.isDemoAuthenticated);
  const checkoutAddress = useStorefrontStore((s) => s.checkoutAddress);
  const fulfillmentMethod = useStorefrontStore((s) => s.fulfillmentMethod);
  const selectedSlotId = useStorefrontStore((s) => s.selectedSlotId);
  const selectedPaymentMethod = useStorefrontStore(
    (s) => s.selectedPaymentMethod,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const lines = hydrated
    ? resolveCartLines({
        cartItems,
        productsById: data.productsById,
        isDemoMode: data.isDemoMode,
        substitutions: itemSubstitutions,
      })
    : [];

  const orderableLines = lines.filter(isLineOrderable);
  const unresolvedIssues = hasUnresolvedCartIssues(lines);
  const hasUnresolvedAck = !unresolvedIssues || outOfStockAcknowledged;
  const subtotalPaise = orderableLines.reduce(
    (sum, l) => sum + l.lineSubtotalPaise,
    0,
  );

  const serviceability = evaluateServiceability({
    pincode: checkoutAddress?.pincode,
    fulfillmentMethod,
    subtotalPaise,
    config: data.config,
  });

  const bill = calculateBillSummary({
    lines,
    couponCatalog: flags.coupons ? data.coupons : [],
    appliedCouponCodes: appliedCoupons,
    config: data.config,
    fulfillmentMethod,
    zoneDeliveryFeePaise: serviceability.deliveryFeePaise,
  });

  const paymentEligibilities = evaluatePaymentMethods({
    config: data.config,
    estimatedPayablePaise: bill.estimatedPayablePaise,
  }).filter((m) => flags[m.id]);

  const prereqs = validateCheckoutStepPrerequisites({
    isDemoMode: data.isDemoMode && flags.orders && flags[fulfillmentMethod],
    hasOrderableItems: orderableLines.length > 0,
    hasUnresolvedAck,
    isDemoAuthenticated,
    address: checkoutAddress,
    fulfillmentMethod,
    serviceability,
    selectedSlotId,
    config: data.config,
    selectedPaymentMethod,
    paymentEligibilities,
  });

  return {
    hydrated,
    locale,
    dict,
    lines,
    orderableLines,
    unresolvedIssues,
    hasUnresolvedAck,
    isDemoAuthenticated,
    checkoutAddress,
    serviceability,
    bill,
    paymentEligibilities,
    prereqs,
  };
}

export function CheckoutOverviewView({ data }: { data: CheckoutAdapterData }) {
  const state = useCheckoutComputedState(data);
  const { dict, orderableLines, prereqs } = state;

  if (!data.isDemoMode) {
    return (
      <CheckoutShell
        activeStep="overview"
        isDemoMode={false}
        config={data.config}
      >
        <EmptyState
          icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          title={dict.home.unconfiguredTitle}
          description={dict.home.unconfiguredDescription}
          action={
            <Button asChild variant="primary">
              <Link href="/">{dict.checkout.continueShopping}</Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  if (state.hydrated && orderableLines.length === 0) {
    return (
      <CheckoutShell activeStep="overview" isDemoMode config={data.config}>
        <EmptyState
          icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          title={dict.cart.emptyTitle}
          description={dict.cart.emptyDescription}
          action={
            <Button asChild variant="primary">
              <Link href="/">{dict.checkout.continueShopping}</Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell
      activeStep="overview"
      isDemoMode
      config={data.config}
      bill={state.bill}
    >
      {/* Mobile step entry CTA */}
      <div className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 md:hidden">
        <p className="mb-3 text-xs text-[var(--okmart-muted-fg)]">
          {dict.checkout.subtitle}
        </p>
        {prereqs.canEnterAddress ? (
          <Button asChild variant="primary" className="min-h-11 w-full">
            <Link href="/checkout/address">{dict.checkout.stepAddress} →</Link>
          </Button>
        ) : (
          <Alert variant="warning">
            <AlertDescription className="text-xs">
              {!state.isDemoAuthenticated
                ? dict.checkout.authGateDescription
                : dict.cartFull.acknowledgeIssuesLabel}
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Unified desktop checkout sections (also accessible on mobile if desired) */}
      <div className="hidden space-y-6 md:block">
        {!prereqs.canEnterAddress ? (
          <Alert variant="warning">
            <AlertDescription className="text-xs">
              {!state.isDemoAuthenticated
                ? dict.checkout.authGateDescription
                : dict.cartFull.acknowledgeIssuesLabel}
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <AddressSection
              serviceability={state.serviceability}
              isDemoMode={data.isDemoMode}
            />
            <DeliverySection
              config={data.config}
              serviceability={state.serviceability}
            />
            <PaymentSection
              config={data.config}
              bill={state.bill}
              lines={orderableLines}
              address={state.checkoutAddress}
              eligibilities={state.paymentEligibilities}
              canSubmitOrder={prereqs.canSubmitOrder}
            />
          </>
        )}
      </div>
    </CheckoutShell>
  );
}
