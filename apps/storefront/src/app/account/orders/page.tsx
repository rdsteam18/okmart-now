import type { Metadata } from "next";
import { OrdersListView } from "@/components/orders/orders-list-view";
import { getOrdersAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountOrdersPage() {
  const { authConfig, isDemoMode, orders, productsById } =
    getOrdersAdapterData();

  return (
    <OrdersListView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      orders={orders}
      productsById={productsById}
    />
  );
}
