import type { Metadata } from "next";
import { CheckoutFailedView } from "@/components/checkout/checkout-substep-views";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Incomplete — Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutFailedPage() {
  return <CheckoutFailedView />;
}
