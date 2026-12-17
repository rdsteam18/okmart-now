import type { Metadata } from "next";
import { KhataView } from "@/components/account/khata-view";
import { getKhataAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Khata — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountKhataPage() {
  const { authConfig, isDemoMode, khataAccount, transactions } =
    getKhataAdapterData();

  return (
    <KhataView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      khataAccount={khataAccount}
      transactions={transactions}
    />
  );
}
