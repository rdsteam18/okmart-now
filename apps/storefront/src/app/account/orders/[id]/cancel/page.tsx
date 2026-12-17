import type { Metadata } from "next";
import { OrderCancelView } from "@/components/orders/order-subpages-views";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cancel Order — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderCancelPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderCancelPage({
  params,
}: OrderCancelPageProps) {
  const { id } = await params;
  const { authConfig, orderConfig, isDemoMode, order } =
    getOrderDetailAdapterData(decodeURIComponent(id));

  return (
    <OrderCancelView
      authConfig={authConfig}
      orderConfig={orderConfig}
      isDemoMode={isDemoMode}
      order={order}
    />
  );
}
