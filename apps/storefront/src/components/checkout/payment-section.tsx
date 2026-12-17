"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  CreditCard,
  Label,
  QrCode,
  Wallet,
  cn,
} from "@okmart/ui";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import type {
  BillSummary,
  CheckoutAddress,
  CheckoutMerchantConfig,
  PaymentMethodEligibility,
  PaymentMethodId,
  ResolvedCartLine,
} from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { useIsOnline } from "./checkout-shell";

interface PaymentSectionProps {
  config: CheckoutMerchantConfig;
  bill: BillSummary;
  lines: ResolvedCartLine[];
  address: CheckoutAddress | null;
  eligibilities: PaymentMethodEligibility[];
  canSubmitOrder: boolean;
}

const PAYMENT_ICON: Record<PaymentMethodId, typeof Wallet> = {
  cod: Wallet,
  upi_qr: QrCode,
  razorpay: CreditCard,
  khata: Wallet,
};

export function PaymentSection({
  config,
  bill,
  lines,
  address,
  eligibilities,
  canSubmitOrder,
}: PaymentSectionProps) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const fulfillmentMethod = useStorefrontStore((s) => s.fulfillmentMethod);
  const selectedSlotId = useStorefrontStore((s) => s.selectedSlotId);
  const deliveryInstructions = useStorefrontStore(
    (s) => s.deliveryInstructions,
  );
  const selectedPaymentMethod = useStorefrontStore(
    (s) => s.selectedPaymentMethod,
  );
  const codHighValueConfirmed = useStorefrontStore(
    (s) => s.codHighValueConfirmed,
  );
  const razorpaySimState = useStorefrontStore((s) => s.razorpaySimState);
  const setSelectedPaymentMethod = useStorefrontStore(
    (s) => s.setSelectedPaymentMethod,
  );
  const setCodHighValueConfirmed = useStorefrontStore(
    (s) => s.setCodHighValueConfirmed,
  );
  const setRazorpaySimState = useStorefrontStore((s) => s.setRazorpaySimState);
  const setDemoCheckoutOutcome = useStorefrontStore(
    (s) => s.setDemoCheckoutOutcome,
  );

  const isOnline = useIsOnline();
  const [submitting, setSubmitting] = React.useState(false);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const usableMethods = eligibilities.filter((m) => m.usable);
  const selectedMeta = eligibilities.find(
    (m) => m.id === selectedPaymentMethod,
  );

  const idempotencyPreview = `demo-idem-${bill.availableItemCount}-${bill.estimatedPayablePaise}`;

  const getDisabledReasonText = (
    reason: PaymentMethodEligibility["disabledReasonKey"],
  ) => {
    const hi = locale === "hi";
    switch (reason) {
      case "cod_max_exceeded":
        return hi ? "अधिकतम COD सीमा से ऊपर" : "Exceeds configured COD limit";
      case "khata_ineligible":
        return hi ? "खाता पात्र नहीं है" : "Account not eligible";
      case "khata_approval_pending":
        return hi ? "खाता स्वीकृति लंबित" : "Approval pending";
      case "khata_insufficient_credit":
        return hi ? "पर्याप्त खाता क्रेडिट उपलब्ध नहीं" : "Insufficient Khata credit";
      case "unconfigured":
        return hi ? "कॉन्फ़िगर नहीं है" : "Unconfigured";
      case "disabled":
      default:
        return hi ? "अक्षम" : "Disabled";
    }
  };

  const codRequiresExtraConfirm = Boolean(
    selectedPaymentMethod === "cod" &&
    selectedMeta?.requiresHighValueConfirmation &&
    !codHighValueConfirmed,
  );

  const handleSimulateSubmit = () => {
    if (
      submitting ||
      !isOnline ||
      !config.isDemoConfig ||
      !canSubmitOrder ||
      codRequiresExtraConfirm ||
      !selectedPaymentMethod
    ) {
      return;
    }

    setSubmitting(true);

    if (selectedPaymentMethod === "upi_qr") {
      setSubmitting(false);
      router.push("/checkout/upi");
      return;
    }

    if (
      selectedPaymentMethod === "razorpay" &&
      (razorpaySimState === "failed" || razorpaySimState === "cancelled")
    ) {
      setDemoCheckoutOutcome({
        status: "failed",
        referenceId: `DEMO-FAIL-${Date.now()}`,
        idempotencyKey: idempotencyPreview,
        paymentMethod: "razorpay",
        estimatedTotalPaise: bill.estimatedPayablePaise,
        reason: razorpaySimState,
      });
      setSubmitting(false);
      router.push("/checkout/failed");
      return;
    }

    setDemoCheckoutOutcome({
      status: "simulated_success",
      referenceId: `DEMO-SIM-${Date.now()}`,
      idempotencyKey: idempotencyPreview,
      paymentMethod: selectedPaymentMethod,
      estimatedTotalPaise: bill.estimatedPayablePaise,
    });
    setSubmitting(false);
    router.push("/checkout/success");
  };

  const selectedSlotObj = config.fulfillmentOptions.scheduled.slots.find(
    (s) => s.id === selectedSlotId,
  );

  return (
    <div className="space-y-5">
      <section
        aria-label={dict.checkout.paymentHeading}
        className="space-y-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
      >
        <h2 className="text-base font-bold text-[var(--okmart-fg)]">
          {dict.checkout.paymentHeading}
        </h2>

        {usableMethods.length === 0 ? (
          <Alert variant="error">
            <AlertDescription>
              {dict.checkout.noUsablePaymentError}
            </AlertDescription>
          </Alert>
        ) : null}

        <div
          role="group"
          aria-label={dict.checkout.paymentHeading}
          className="space-y-2.5"
        >
          {eligibilities.map((method) => {
            const Icon = PAYMENT_ICON[method.id];
            const isSelected = selectedPaymentMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                disabled={!method.usable}
                aria-pressed={isSelected}
                onClick={() => setSelectedPaymentMethod(method.id)}
                className={cn(
                  "flex min-h-14 w-full cursor-pointer items-start justify-between gap-3 rounded-[var(--okmart-radius)] border p-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55",
                  isSelected
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
                )}
              >
                <div className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--okmart-primary)]"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold">
                      {dict.checkout.paymentLabels[method.id]}
                    </p>
                    <p className="text-xs opacity-85">
                      {dict.checkout.paymentDescriptions[method.id]}
                    </p>
                  </div>
                </div>
                {!method.usable ? (
                  <Badge variant="outline" className="shrink-0 text-[11px]">
                    {getDisabledReasonText(method.disabledReasonKey)}
                  </Badge>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* COD contextual controls */}
        {selectedPaymentMethod === "cod" && selectedMeta?.usable ? (
          <div className="space-y-2 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] p-3 text-xs">
            {selectedMeta.requiresFirstOrderPhoneVerification ? (
              <p className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.codFirstOrderNote}
              </p>
            ) : null}
            {selectedMeta.requiresHighValueConfirmation ? (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="cod-high-value-confirm"
                  checked={codHighValueConfirmed}
                  onCheckedChange={(checked) =>
                    setCodHighValueConfirmed(checked === true)
                  }
                />
                <Label
                  htmlFor="cod-high-value-confirm"
                  className="cursor-pointer text-xs"
                >
                  {dict.checkout.codHighValueLabel}
                </Label>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Khata credit info */}
        {selectedPaymentMethod === "khata" ? (
          <div className="grid grid-cols-3 gap-2 rounded-[var(--okmart-radius)] bg-[var(--okmart-bg)] p-3 text-xs">
            <div>
              <p className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.khataLimitLabel}
              </p>
              <p className="font-bold tabular-nums">
                {formatInrFromPaise(
                  config.paymentConfig.khata.creditLimitPaise,
                )}
              </p>
            </div>
            <div>
              <p className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.khataOutstandingLabel}
              </p>
              <p className="font-bold tabular-nums">
                {formatInrFromPaise(
                  config.paymentConfig.khata.outstandingPaise,
                )}
              </p>
            </div>
            <div>
              <p className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.khataAvailableLabel}
              </p>
              <p className="font-bold text-[var(--okmart-primary)] tabular-nums">
                {formatInrFromPaise(selectedMeta?.availableCreditPaise ?? 0)}
              </p>
            </div>
          </div>
        ) : null}

        {/* Razorpay status simulation preview */}
        {selectedPaymentMethod === "razorpay" ? (
          <div className="space-y-2.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-bg)] p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[var(--okmart-fg)]">
                {dict.checkout.razorpayTitle}
              </span>
              <Badge variant="outline">{razorpaySimState}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRazorpaySimState("initiated")}
              >
                {dict.checkout.razorpaySimulateInit}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRazorpaySimState("failed")}
              >
                {dict.checkout.razorpaySimulateFail}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRazorpaySimState("cancelled")}
              >
                {dict.checkout.razorpaySimulateCancel}
              </Button>
              {razorpaySimState !== "idle" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setRazorpaySimState("idle")}
                >
                  {dict.checkout.razorpayRetry}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      {/* Order Review */}
      <section
        aria-label={dict.checkout.reviewHeading}
        className="space-y-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
      >
        <h2 className="text-base font-bold text-[var(--okmart-fg)]">
          {dict.checkout.reviewHeading}
        </h2>

        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[var(--okmart-muted-fg)]">
              {dict.checkout.stepAddress}
            </dt>
            <dd className="font-medium text-[var(--okmart-fg)]">
              {address
                ? `${address.recipientName} — ${address.houseFlat}, ${address.streetArea}, ${address.pincode}`
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--okmart-muted-fg)]">
              {dict.checkout.fulfillmentLabel}
            </dt>
            <dd className="font-medium text-[var(--okmart-fg)]">
              {fulfillmentMethod === "instant"
                ? dict.checkout.instantLabel
                : fulfillmentMethod === "pickup"
                  ? dict.checkout.pickupLabel
                  : `${dict.checkout.scheduledLabel}${
                      selectedSlotObj
                        ? ` (${getLocalizedText(selectedSlotObj.windowText, locale)})`
                        : ""
                    }`}
            </dd>
          </div>
          {deliveryInstructions ? (
            <div className="sm:col-span-2">
              <dt className="text-[var(--okmart-muted-fg)]">
                {dict.checkout.instructionsLabel}
              </dt>
              <dd className="font-medium text-[var(--okmart-fg)]">
                {deliveryInstructions}
              </dd>
            </div>
          ) : null}
        </dl>

        <ul className="divide-y divide-[var(--okmart-border)] border-t border-[var(--okmart-border)] pt-2 text-xs">
          {lines.map((line) => (
            <li
              key={line.key}
              className="flex items-center justify-between gap-2 py-1.5"
            >
              <span className="truncate">
                {getLocalizedText(line.name, locale)} ({line.unitText}) ×{" "}
                {line.quantity}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatInrFromPaise(line.lineSubtotalPaise)}
              </span>
            </li>
          ))}
        </ul>

        <p className="text-[11px] text-[var(--okmart-muted-fg)] tabular-nums">
          {dict.checkout.idempotencyLabel}: <code>{idempotencyPreview}</code>
        </p>

        <Button
          type="button"
          variant="primary"
          disabled={
            submitting ||
            !isOnline ||
            !config.isDemoConfig ||
            !canSubmitOrder ||
            codRequiresExtraConfirm ||
            usableMethods.length === 0
          }
          onClick={handleSimulateSubmit}
          className="min-h-11 w-full"
        >
          {submitting
            ? dict.checkout.submittingLabel
            : dict.checkout.simulateOrderSubmit}
        </Button>
      </section>
    </div>
  );
}
