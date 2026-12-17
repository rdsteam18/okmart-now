import type { Metadata } from "next";
import { CheckoutPaymentStepView } from "@/components/checkout/checkout-substep-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment & Review — Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutPaymentPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutPaymentStepView data={data} />;
}
