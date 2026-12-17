import type { Metadata } from "next";
import { OrderSubstitutionView } from "@/components/orders/order-subpages-views";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Substitution Review — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderSubstitutionPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderSubstitutionPage({
  params,
}: OrderSubstitutionPageProps) {
  const { id } = await params;
  const { authConfig, orderConfig, isDemoMode, order } =
    getOrderDetailAdapterData(decodeURIComponent(id));

  return (
    <OrderSubstitutionView
      authConfig={authConfig}
      orderConfig={orderConfig}
      isDemoMode={isDemoMode}
      order={order}
    />
  );
}
