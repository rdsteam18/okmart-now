import type { Metadata } from "next";
import { OrderInvoiceView } from "@/components/orders/order-subpages-views";
import { getOrderDetailAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Invoice Preview — OKmart Now",
  robots: { index: false, follow: false },
};

interface OrderInvoicePageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountOrderInvoicePage({
  params,
}: OrderInvoicePageProps) {
  const { id } = await params;
  const { authConfig, orderConfig, isDemoMode, order } =
    getOrderDetailAdapterData(decodeURIComponent(id));

  return (
    <OrderInvoiceView
      authConfig={authConfig}
      orderConfig={orderConfig}
      isDemoMode={isDemoMode}
      order={order}
    />
  );
}
