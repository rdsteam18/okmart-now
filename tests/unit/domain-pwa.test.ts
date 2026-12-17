import { describe, expect, it } from "vitest";
import {
  computeAvailableStock,
  computeKhataAvailablePaise,
  formatInrFromPaise,
  getLocalizedText,
  mapAdminCouponDiscountKind,
  normalizeToCanonicalOrderStatus,
  normalizeToCanonicalPaymentStatus,
} from "@okmart/domain";

describe("@okmart/domain shared contracts & calculations", () => {
  it("normalizes storefront and admin order/payment statuses consistently", () => {
    expect(normalizeToCanonicalOrderStatus("awaiting_payment")).toBe(
      "awaiting_verification",
    );
    expect(normalizeToCanonicalOrderStatus("rejected")).toBe("rejected");
    expect(normalizeToCanonicalPaymentStatus("submitted_utr")).toBe(
      "verification_required",
    );
    expect(normalizeToCanonicalPaymentStatus("verified")).toBe("paid");
    expect(normalizeToCanonicalPaymentStatus("khata_posted")).toBe("paid");
    expect(mapAdminCouponDiscountKind("percentage")).toBe("percent");
    expect(mapAdminCouponDiscountKind("fixed")).toBe("flat_paise");
  });

  it("formats INR paise and computes bounded stock/Khata availability identically", () => {
    expect(formatInrFromPaise(1845000)).toBe("₹18,450");
    expect(formatInrFromPaise(250)).toBe("₹2.50");
    expect(formatInrFromPaise(-1300)).toBe("-₹13");
    expect(computeAvailableStock(18, 2)).toBe(16);
    expect(computeAvailableStock(2, 10)).toBe(0);
    expect(computeKhataAvailablePaise(250000, 50000)).toBe(200000);
    expect(getLocalizedText({ en: "Milk", hi: "दूध" }, "hi")).toBe("दूध");
    expect(getLocalizedText({ en: "Milk", hi: "" }, "hi")).toBe("Milk");
  });
});
