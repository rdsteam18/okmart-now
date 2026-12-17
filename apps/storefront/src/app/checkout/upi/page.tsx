import type { Metadata } from "next";
import { CheckoutUpiView } from "@/components/checkout/checkout-substep-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manual UPI Verification — Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutUpiPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutUpiView data={data} />;
}
