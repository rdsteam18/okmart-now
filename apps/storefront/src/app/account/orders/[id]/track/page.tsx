import type { Metadata } from "next";
import { OrderTrackingView } from "@/components/orders/order-subpages-views";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Order — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderTrackPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderTrackPage({
  params,
}: OrderTrackPageProps) {
  const { id } = await params;
  const { authConfig, isDemoMode, order } = getOrderDetailAdapterData(
    decodeURIComponent(id),
  );

  return (
    <OrderTrackingView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      order={order}
    />
  );
}
