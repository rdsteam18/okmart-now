import type { Metadata } from "next";
import { OrderReturnView } from "@/components/orders/order-subpages-views";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Return or Replace — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderReturnPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderReturnPage({
  params,
}: OrderReturnPageProps) {
  const { id } = await params;
  const { authConfig, orderConfig, isDemoMode, order } =
    getOrderDetailAdapterData(decodeURIComponent(id));

  return (
    <OrderReturnView
      authConfig={authConfig}
      orderConfig={orderConfig}
      isDemoMode={isDemoMode}
      order={order}
    />
  );
}
