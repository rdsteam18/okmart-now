import type { Metadata } from "next";
import { AccountDashboardView } from "@/components/account/account-dashboard-view";
import {
  getKhataAdapterData,
  getOrdersAdapterData,
} from "@/lib/adapters/orders-khata-adapter";
import { isActiveOrderStatus } from "@/lib/orders/helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  const { authConfig, isDemoMode, orders } = getOrdersAdapterData();
  const { khataAccount } = getKhataAdapterData();
  const activeTrackOrder = orders.find((o) => isActiveOrderStatus(o.status));

  return (
    <AccountDashboardView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      demoOrdersCount={isDemoMode ? orders.length : undefined}
      activeTrackOrder={
        isDemoMode && activeTrackOrder
          ? {
              id: activeTrackOrder.id,
              orderReference: activeTrackOrder.orderReference,
            }
          : undefined
      }
      khataAvailableCreditPaise={
        isDemoMode && khataAccount.enabled
          ? khataAccount.availableCreditPaise
          : undefined
      }
    />
  );
}
