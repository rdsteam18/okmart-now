import type { Metadata } from "next";
import { CheckoutOverviewView } from "@/components/checkout/checkout-step-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutOverviewView data={data} />;
}
