export type OkmartLocale = "en" | "hi";

export interface LocalizedText {
  en: string;
  hi: string;
}

export type SaleType = "packaged" | "weighted";
export type FulfillmentMethod = "delivery" | "pickup";
export type PaymentMethodId = "cod" | "upi" | "razorpay" | "khata";
export type StoreOperatingStatus = "open" | "busy" | "closed" | "maintenance";
export type InventoryMode = "independent" | "external_pos";

export type CanonicalOrderStatus =
  | "placed"
  | "awaiting_verification"
  | "accepted"
  | "picking"
  | "packing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export type CanonicalPaymentStatus =
  | "pending"
  | "verification_required"
  | "authorized"
  | "paid"
  | "failed"
  | "cancelled"
  | "partially_refunded"
  | "refunded";

export type CanonicalKhataStatus =
  "pending_approval" | "active" | "suspended" | "rejected";

export type SubstitutionDecision = "pending" | "approved" | "rejected";

export type CanonicalHomepageSectionType =
  | "hero_carousel"
  | "promo_banner"
  | "category_grid"
  | "daily_deals"
  | "product_collection"
  | "best_sellers"
  | "buy_again"
  | "brand_collection"
  | "recommendations"
  | "merchant_benefits";

export type CouponDiscountKind = "flat_paise" | "percent";

export function normalizeToCanonicalOrderStatus(
  status: string,
): CanonicalOrderStatus {
  if (status === "awaiting_payment") return "awaiting_verification";
  switch (status) {
    case "placed":
    case "awaiting_verification":
    case "accepted":
    case "picking":
    case "packing":
    case "ready":
    case "out_for_delivery":
    case "delivered":
    case "rejected":
    case "cancelled":
      return status;
    default:
      return "placed";
  }
}

export function normalizeToCanonicalPaymentStatus(
  status: string,
): CanonicalPaymentStatus {
  switch (status) {
    case "submitted_utr":
      return "verification_required";
    case "verified":
    case "khata_posted":
      return "paid";
    case "pending":
    case "verification_required":
    case "authorized":
    case "paid":
    case "failed":
    case "cancelled":
    case "partially_refunded":
    case "refunded":
      return status;
    default:
      return "pending";
  }
}

export function mapAdminCouponDiscountKind(
  adminKind: "percentage" | "fixed",
): CouponDiscountKind {
  return adminKind === "percentage" ? "percent" : "flat_paise";
}

export function getLocalizedText(
  text: LocalizedText,
  locale: OkmartLocale,
): string {
  return locale === "hi" && text.hi.trim().length > 0 ? text.hi : text.en;
}
