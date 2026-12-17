import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/cart-page-view";
import { getCheckoutAdapterData } from "@/lib/adapters/checkout-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Cart — OKmart Now",
  description:
    "Review your demonstration grocery cart, estimated savings, coupons, and delivery options.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  const data = getCheckoutAdapterData();

  return (
    <CartPageView
      isDemoMode={data.isDemoMode}
      config={data.config}
      coupons={data.coupons}
      allProducts={data.allProducts}
      productsById={data.productsById}
    />
  );
}
