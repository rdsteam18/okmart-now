import type { Metadata } from "next";
import { CheckoutAddressStepView } from "@/components/checkout/checkout-substep-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Delivery Address — Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutAddressPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutAddressStepView data={data} />;
}
