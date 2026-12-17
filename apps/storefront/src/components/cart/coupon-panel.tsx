"use client";

import * as React from "react";
import { Badge, Button, Input, Label, Tag, X } from "@okmart/ui";
import { formatInrFromPaise } from "@/lib/catalog/format";
import { validateCouponApplication } from "@/lib/checkout/coupons";
import type {
  AppliedCouponSummary,
  CouponDefinition,
  CouponRejectionReason,
  ResolvedCartLine,
} from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CouponPanelProps {
  couponCatalog: CouponDefinition[];
  appliedCoupons: AppliedCouponSummary[];
  appliedCodes: string[];
  orderableLines: ResolvedCartLine[];
  isDemoMode: boolean;
}

function getReasonMessage(
  reason: CouponRejectionReason | undefined,
  shortfallPaise: number | undefined,
  locale: "en" | "hi",
): string {
  const hi = locale === "hi";
  switch (reason) {
    case "empty_code":
      return hi ? "कूपन कोड दर्ज करें।" : "Enter a coupon code.";
    case "expired":
      return hi
        ? "यह डेमो कूपन समाप्त हो चुका है।"
        : "This demo coupon has expired.";
    case "already_applied":
      return hi ? "यह कूपन पहले से लागू है।" : "This coupon is already applied.";
    case "minimum_order_not_met":
      return hi
        ? `न्यूनतम ऑर्डर सीमा पूरी नहीं हुई (${formatInrFromPaise(shortfallPaise ?? 0)} और जोड़ें)।`
        : `Minimum order requirement not met (add ${formatInrFromPaise(shortfallPaise ?? 0)} more).`;
    case "category_ineligible":
      return hi
        ? "कार्ट की कोई वस्तु इस कूपन के लिए पात्र नहीं है।"
        : "No current cart items qualify for this coupon.";
    case "non_stackable_conflict":
      return hi
        ? "यह कूपन किसी अन्य कूपन के साथ नहीं जोड़ा जा सकता।"
        : "This coupon cannot be stacked with another active coupon.";
    case "demo_disabled":
      return hi ? "डेमो कूपन निष्क्रिय हैं।" : "Demo coupons are disabled.";
    case "invalid_code":
    default:
      return hi ? "अमान्य कूपन कोड।" : "Invalid coupon code.";
  }
}

export function CouponPanel({
  couponCatalog,
  appliedCoupons,
  appliedCodes,
  orderableLines,
  isDemoMode,
}: CouponPanelProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const applyCoupon = useStorefrontStore((s) => s.applyCoupon);
  const removeCoupon = useStorefrontStore((s) => s.removeCoupon);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [codeInput, setCodeInput] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const outcome = validateCouponApplication({
      rawCode: codeInput,
      existingCodes: appliedCodes,
      couponCatalog,
      lines: orderableLines,
      isDemoMode,
    });
    setSubmitting(false);

    if (!outcome.valid || !outcome.coupon) {
      setErrorMsg(
        getReasonMessage(
          outcome.reason,
          outcome.minOrderShortfallPaise,
          locale,
        ),
      );
      return;
    }

    setErrorMsg(null);
    applyCoupon(outcome.coupon.code);
    setCodeInput("");
  };

  if (!isDemoMode) return null;

  return (
    <section
      aria-label={dict.cartFull.couponHeading}
      className="space-y-3 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
    >
      <div className="flex items-center gap-2">
        <Tag
          className="h-4 w-4 text-[var(--okmart-primary)]"
          aria-hidden="true"
        />
        <h2 className="text-sm font-bold text-[var(--okmart-fg)]">
          {dict.cartFull.couponHeading}
        </h2>
      </div>

      <form onSubmit={handleApply} className="flex gap-2">
        <div className="min-w-0 flex-1">
          <Label htmlFor="cart-coupon-input" className="sr-only">
            {dict.cartFull.couponPlaceholder}
          </Label>
          <Input
            id="cart-coupon-input"
            value={codeInput}
            onChange={(e) => {
              setErrorMsg(null);
              setCodeInput(e.target.value);
            }}
            placeholder={dict.cartFull.couponPlaceholder}
            aria-invalid={errorMsg ? true : undefined}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          disabled={submitting}
          className="min-h-11"
        >
          {dict.cartFull.applyCoupon}
        </Button>
      </form>

      {errorMsg ? (
        <p
          role="alert"
          className="text-xs font-medium text-[var(--okmart-error)]"
        >
          {errorMsg}
        </p>
      ) : null}

      {appliedCoupons.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {appliedCoupons.map((applied) => (
            <Badge
              key={applied.code}
              variant="default"
              className="gap-1.5 py-1 pl-2.5 pr-1.5"
            >
              <span>
                {applied.code} (−{formatInrFromPaise(applied.discountPaise)})
              </span>
              <button
                type="button"
                onClick={() => removeCoupon(applied.code)}
                aria-label={`${dict.cartFull.removeCoupon}: ${applied.code}`}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-black/15"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}

      <p className="text-[11px] text-[var(--okmart-muted-fg)]">
        {dict.cartFull.couponDemoHint}
      </p>
    </section>
  );
}
