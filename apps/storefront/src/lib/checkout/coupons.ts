import type {
  AppliedCouponSummary,
  CouponDefinition,
  CouponValidationOutcome,
  ResolvedCartLine,
} from "./types";

export function normalizeCouponCode(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

function computeEligibleSubtotal(
  coupon: CouponDefinition,
  lines: ResolvedCartLine[],
): number {
  let eligible = 0;
  for (const line of lines) {
    if (
      !coupon.categorySlugs ||
      coupon.categorySlugs.length === 0 ||
      (line.categorySlug && coupon.categorySlugs.includes(line.categorySlug))
    ) {
      eligible += line.lineSubtotalPaise;
    }
  }
  return eligible;
}

function computeRawCouponDiscount(
  coupon: CouponDefinition,
  eligibleSubtotalPaise: number,
): number {
  if (eligibleSubtotalPaise <= 0) return 0;

  let discount = 0;
  if (coupon.discountType === "flat_paise") {
    discount = coupon.discountValue;
  } else {
    discount = Math.round((eligibleSubtotalPaise * coupon.discountValue) / 100);
  }

  if (
    typeof coupon.maxDiscountPaise === "number" &&
    coupon.maxDiscountPaise > 0
  ) {
    discount = Math.min(discount, coupon.maxDiscountPaise);
  }

  return Math.max(0, Math.min(eligibleSubtotalPaise, discount));
}

export function validateCouponApplication(params: {
  rawCode: string;
  existingCodes: string[];
  couponCatalog: CouponDefinition[];
  lines: ResolvedCartLine[];
  isDemoMode: boolean;
}): CouponValidationOutcome {
  if (!params.isDemoMode) {
    return { valid: false, reason: "demo_disabled", discountPaise: 0 };
  }

  const code = normalizeCouponCode(params.rawCode);
  if (!code) {
    return { valid: false, reason: "empty_code", discountPaise: 0 };
  }

  const normalizedExisting = params.existingCodes.map(normalizeCouponCode);
  if (normalizedExisting.includes(code)) {
    return { valid: false, reason: "already_applied", discountPaise: 0 };
  }

  const coupon = params.couponCatalog.find(
    (c) => normalizeCouponCode(c.code) === code,
  );
  if (!coupon) {
    return { valid: false, reason: "invalid_code", discountPaise: 0 };
  }

  if (coupon.expired) {
    return {
      valid: false,
      reason: "expired",
      coupon,
      discountPaise: 0,
    };
  }

  const totalSubtotalPaise = params.lines.reduce(
    (sum, l) => sum + l.lineSubtotalPaise,
    0,
  );

  if (totalSubtotalPaise < coupon.minOrderPaise) {
    return {
      valid: false,
      reason: "minimum_order_not_met",
      coupon,
      discountPaise: 0,
      minOrderShortfallPaise: coupon.minOrderPaise - totalSubtotalPaise,
    };
  }

  const eligibleSubtotalPaise = computeEligibleSubtotal(coupon, params.lines);
  if (eligibleSubtotalPaise <= 0) {
    return {
      valid: false,
      reason: "category_ineligible",
      coupon,
      discountPaise: 0,
    };
  }

  // Stacking rule:
  // - Non-stackable coupon cannot coexist with any other coupon.
  // - Existing non-stackable coupon blocks adding any additional coupon.
  if (normalizedExisting.length > 0) {
    const existingDefs = normalizedExisting
      .map((ec) =>
        params.couponCatalog.find((c) => normalizeCouponCode(c.code) === ec),
      )
      .filter((c): c is CouponDefinition => Boolean(c));

    if (!coupon.stackable || existingDefs.some((c) => !c.stackable)) {
      return {
        valid: false,
        reason: "non_stackable_conflict",
        coupon,
        discountPaise: 0,
      };
    }
  }

  const discountPaise = computeRawCouponDiscount(coupon, eligibleSubtotalPaise);
  return {
    valid: discountPaise > 0,
    reason: discountPaise > 0 ? undefined : "category_ineligible",
    coupon,
    discountPaise,
  };
}

export function applyValidatedCoupons(params: {
  codes: string[];
  couponCatalog: CouponDefinition[];
  lines: ResolvedCartLine[];
  isDemoMode: boolean;
}): {
  appliedCoupons: AppliedCouponSummary[];
  totalDiscountPaise: number;
} {
  if (!params.isDemoMode || params.codes.length === 0) {
    return { appliedCoupons: [], totalDiscountPaise: 0 };
  }

  const accepted: AppliedCouponSummary[] = [];
  const acceptedCodes: string[] = [];
  let totalDiscount = 0;

  const totalSubtotal = params.lines.reduce(
    (sum, l) => sum + l.lineSubtotalPaise,
    0,
  );

  for (const rawCode of params.codes) {
    const outcome = validateCouponApplication({
      rawCode,
      existingCodes: acceptedCodes,
      couponCatalog: params.couponCatalog,
      lines: params.lines,
      isDemoMode: params.isDemoMode,
    });
    if (outcome.valid && outcome.coupon) {
      const capped = Math.min(
        outcome.discountPaise,
        Math.max(0, totalSubtotal - totalDiscount),
      );
      if (capped > 0) {
        accepted.push({
          code: outcome.coupon.code,
          discountPaise: capped,
          stackable: outcome.coupon.stackable,
        });
        acceptedCodes.push(outcome.coupon.code);
        totalDiscount += capped;
      }
    }
  }

  return { appliedCoupons: accepted, totalDiscountPaise: totalDiscount };
}
