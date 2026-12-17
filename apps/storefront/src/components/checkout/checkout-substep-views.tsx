"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  AlertTriangle,
  Badge,
  Button,
  CheckCircle2,
  EmptyState,
  Input,
  Label,
  QrCode,
} from "@okmart/ui";
import { formatInrFromPaise } from "@/lib/catalog/format";
import type { CheckoutAdapterData } from "@/lib/adapters/checkout-adapter";
import { isValidTwelveDigitUtr } from "@/lib/checkout/serviceability";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AddressSection } from "./address-section";
import { CheckoutShell } from "./checkout-shell";
import { useCheckoutComputedState } from "./checkout-step-views";
import { DeliverySection } from "./delivery-section";
import { PaymentSection } from "./payment-section";

export function CheckoutAddressStepView({
  data,
}: {
  data: CheckoutAdapterData;
}) {
  const state = useCheckoutComputedState(data);
  const { dict, prereqs } = state;

  if (!data.isDemoMode || !prereqs.canEnterAddress) {
    return (
      <CheckoutShell
        activeStep="address"
        isDemoMode={data.isDemoMode}
        config={data.config}
      >
        <EmptyState
          title={
            !data.isDemoMode
              ? dict.home.unconfiguredTitle
              : dict.checkout.authGateTitle
          }
          description={
            !data.isDemoMode
              ? dict.home.unconfiguredDescription
              : dict.checkout.authGateDescription
          }
          action={
            <Button asChild variant="outline">
              <Link href="/cart">{dict.checkout.returnToCart}</Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell
      activeStep="address"
      isDemoMode
      config={data.config}
      bill={state.bill}
    >
      <AddressSection
        serviceability={state.serviceability}
        isDemoMode={data.isDemoMode}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/cart">{dict.checkout.backToCart}</Link>
        </Button>
        {prereqs.canEnterDelivery ? (
          <Button asChild variant="primary" className="min-h-11">
            <Link href="/checkout/delivery">
              {dict.checkout.continueToDelivery} →
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="primary" disabled className="min-h-11">
            {dict.checkout.continueToDelivery}
          </Button>
        )}
      </div>
    </CheckoutShell>
  );
}

export function CheckoutDeliveryStepView({
  data,
}: {
  data: CheckoutAdapterData;
}) {
  const state = useCheckoutComputedState(data);
  const { dict, prereqs } = state;

  if (!data.isDemoMode || !prereqs.canEnterDelivery) {
    return (
      <CheckoutShell
        activeStep="delivery"
        isDemoMode={data.isDemoMode}
        config={data.config}
      >
        <EmptyState
          title={dict.checkout.addressHeading}
          description={
            !data.isDemoMode
              ? dict.home.unconfiguredDescription
              : dict.checkout.addressValidationError
          }
          action={
            <Button asChild variant="outline">
              <Link href="/checkout/address">{dict.checkout.stepAddress}</Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell
      activeStep="delivery"
      isDemoMode
      config={data.config}
      bill={state.bill}
    >
      <DeliverySection
        config={data.config}
        serviceability={state.serviceability}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/checkout/address">← {dict.checkout.backStep}</Link>
        </Button>
        {prereqs.canEnterPayment ? (
          <Button asChild variant="primary" className="min-h-11">
            <Link href="/checkout/payment">
              {dict.checkout.continueToPayment} →
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="primary" disabled className="min-h-11">
            {dict.checkout.continueToPayment}
          </Button>
        )}
      </div>
    </CheckoutShell>
  );
}

export function CheckoutPaymentStepView({
  data,
}: {
  data: CheckoutAdapterData;
}) {
  const state = useCheckoutComputedState(data);
  const { dict, prereqs, orderableLines } = state;

  if (!data.isDemoMode || !prereqs.canEnterPayment) {
    return (
      <CheckoutShell
        activeStep="payment"
        isDemoMode={data.isDemoMode}
        config={data.config}
      >
        <EmptyState
          title={dict.checkout.deliveryHeading}
          description={
            !data.isDemoMode
              ? dict.home.unconfiguredDescription
              : dict.checkout.chooseSlotLabel
          }
          action={
            <Button asChild variant="outline">
              <Link href="/checkout/delivery">
                {dict.checkout.stepDelivery}
              </Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell
      activeStep="payment"
      isDemoMode
      config={data.config}
      bill={state.bill}
    >
      <PaymentSection
        config={data.config}
        bill={state.bill}
        lines={orderableLines}
        address={state.checkoutAddress}
        eligibilities={state.paymentEligibilities}
        canSubmitOrder={prereqs.canSubmitOrder}
      />
      <div className="flex justify-start">
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/checkout/delivery">← {dict.checkout.backStep}</Link>
        </Button>
      </div>
    </CheckoutShell>
  );
}

export function CheckoutUpiView({ data }: { data: CheckoutAdapterData }) {
  const router = useRouter();
  const state = useCheckoutComputedState(data);
  const { dict, prereqs } = state;

  const utrReference = useStorefrontStore((s) => s.utrReference);
  const upiVerificationState = useStorefrontStore(
    (s) => s.upiVerificationState,
  );
  const setUtrReference = useStorefrontStore((s) => s.setUtrReference);
  const setUpiVerificationState = useStorefrontStore(
    (s) => s.setUpiVerificationState,
  );
  const [utrError, setUtrError] = React.useState(false);

  if (
    !data.isDemoMode ||
    !prereqs.canEnterPayment ||
    !data.config.paymentConfig.upi_qr.configured
  ) {
    return (
      <CheckoutShell
        activeStep="payment"
        isDemoMode={data.isDemoMode}
        config={data.config}
      >
        <EmptyState
          title={dict.checkout.upiPageTitle}
          description={dict.home.unconfiguredDescription}
          action={
            <Button asChild variant="outline">
              <Link href="/checkout/payment">{dict.checkout.stepPayment}</Link>
            </Button>
          }
        />
      </CheckoutShell>
    );
  }

  const handleSubmitUtr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidTwelveDigitUtr(utrReference)) {
      setUtrError(true);
      return;
    }
    setUtrError(false);
    setUpiVerificationState("pending_verification");
  };

  return (
    <CheckoutShell
      activeStep="payment"
      isDemoMode
      config={data.config}
      bill={state.bill}
    >
      <section
        aria-label={dict.checkout.upiPageTitle}
        className="space-y-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-5 shadow-[var(--okmart-shadow-sm)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--okmart-fg)]">
            {dict.checkout.upiPageTitle}
          </h2>
          <Badge variant="outline">{upiVerificationState}</Badge>
        </div>

        <Alert variant="warning">
          <AlertDescription className="text-xs">
            {dict.checkout.upiQrPlaceholderNote}
          </AlertDescription>
        </Alert>

        <div className="flex flex-col items-center gap-2 rounded-[var(--okmart-radius)] border border-dashed border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-5 text-center">
          <QrCode
            className="h-20 w-20 text-[var(--okmart-muted-fg)]"
            aria-hidden="true"
          />
          <p className="text-sm font-bold text-[var(--okmart-fg)] tabular-nums">
            {dict.cartFull.estimatedTotalLabel}:{" "}
            {formatInrFromPaise(state.bill.estimatedPayablePaise)}
          </p>
        </div>

        <form onSubmit={handleSubmitUtr} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="upi-utr-input">{dict.checkout.upiUtrLabel}</Label>
            <Input
              id="upi-utr-input"
              inputMode="numeric"
              maxLength={12}
              value={utrReference}
              onChange={(e) => {
                setUtrError(false);
                setUtrReference(e.target.value);
              }}
              placeholder={dict.checkout.upiUtrPlaceholder}
              aria-invalid={utrError ? true : undefined}
            />
          </div>

          {utrError ? (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--okmart-error)]"
            >
              {dict.checkout.upiUtrInvalid}
            </p>
          ) : null}

          {upiVerificationState === "pending_verification" ? (
            <Alert variant="info">
              <AlertDescription className="text-xs">
                {dict.checkout.upiPendingNotice}
              </AlertDescription>
            </Alert>
          ) : upiVerificationState === "rejected" ? (
            <Alert variant="error">
              <AlertDescription className="text-xs">
                {dict.checkout.upiRejectedNotice}
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" className="min-h-11">
              {dict.checkout.upiSubmitUtr}
            </Button>
            {upiVerificationState === "pending_verification" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setUpiVerificationState("rejected")}
                className="min-h-11"
              >
                {dict.checkout.razorpaySimulateFail}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setUpiVerificationState("idle");
                router.push("/checkout/payment");
              }}
              className="min-h-11"
            >
              {dict.checkout.retryPayment}
            </Button>
          </div>
        </form>
      </section>
    </CheckoutShell>
  );
}

export function CheckoutSuccessView({ isDemoMode }: { isDemoMode: boolean }) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoCheckoutOutcome = useStorefrontStore((s) => s.demoCheckoutOutcome);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  const validOutcome =
    isDemoMode &&
    demoCheckoutOutcome &&
    demoCheckoutOutcome.status === "simulated_success";

  if (!validOutcome) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          icon={
            <AlertTriangle
              className="h-7 w-7 text-[var(--okmart-warning)]"
              aria-hidden="true"
            />
          }
          title={dict.checkout.successNoOrderTitle}
          description={dict.checkout.successNoOrderDesc}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild variant="primary">
                <Link href="/cart">{dict.checkout.returnToCart}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">{dict.checkout.continueShopping}</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 py-12">
      <div className="space-y-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-6 text-center shadow-[var(--okmart-shadow-sm)]">
        <CheckCircle2
          className="mx-auto h-12 w-12 text-[var(--okmart-primary)]"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <Badge variant="default">{dict.home.demoBadge}</Badge>
          <h1 className="text-2xl font-bold text-[var(--okmart-fg)]">
            {dict.checkout.successTitle}
          </h1>
          <p className="text-xs text-[var(--okmart-muted-fg)]">
            {dict.checkout.demoSimulationBanner}
          </p>
        </div>

        <dl className="space-y-1 rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-bg)] p-3 text-xs tabular-nums">
          <div className="flex justify-between">
            <dt className="text-[var(--okmart-muted-fg)]">Reference</dt>
            <dd className="font-semibold">{demoCheckoutOutcome.referenceId}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--okmart-muted-fg)]">
              {dict.cartFull.estimatedTotalLabel}
            </dt>
            <dd className="font-bold">
              {formatInrFromPaise(demoCheckoutOutcome.estimatedTotalPaise)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild variant="primary">
            <Link href="/">{dict.checkout.continueShopping}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/cart">{dict.checkout.returnToCart}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CheckoutFailedView() {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const demoCheckoutOutcome = useStorefrontStore((s) => s.demoCheckoutOutcome);
  const dict = getStorefrontDictionary(hydrated ? language : "en");

  return (
    <div className="mx-auto max-w-xl space-y-5 px-4 py-12">
      <EmptyState
        icon={
          <AlertTriangle
            className="h-7 w-7 text-[var(--okmart-error)]"
            aria-hidden="true"
          />
        }
        title={dict.checkout.failedTitle}
        description={
          demoCheckoutOutcome?.reason
            ? `${dict.checkout.failedDesc} (${demoCheckoutOutcome.reason})`
            : dict.checkout.failedDesc
        }
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild variant="primary">
              <Link href="/checkout/payment">{dict.checkout.retryPayment}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/cart">{dict.checkout.returnToCart}</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">{dict.checkout.continueShopping}</Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}
