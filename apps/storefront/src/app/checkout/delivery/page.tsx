import type { Metadata } from "next";
import { CheckoutDeliveryStepView } from "@/components/checkout/checkout-substep-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Delivery Method — Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutDeliveryPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutDeliveryStepView data={data} />;
}
