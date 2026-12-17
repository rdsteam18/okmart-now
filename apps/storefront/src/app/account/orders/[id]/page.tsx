import type { Metadata } from "next";
import { OrderDetailView } from "@/components/orders/order-detail-view";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const { authConfig, orderConfig, isDemoMode, order, productsById } =
    getOrderDetailAdapterData(decodeURIComponent(id));

  return (
    <OrderDetailView
      authConfig={authConfig}
      orderConfig={orderConfig}
      isDemoMode={isDemoMode}
      order={order}
      productsById={productsById}
    />
  );
}
