import type { Metadata } from "next";
import { CheckoutSuccessView } from "@/components/checkout/checkout-substep-views";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Status — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  const data = getCheckoutAdapterData();
  return <CheckoutSuccessView isDemoMode={data.isDemoMode} />;
}
