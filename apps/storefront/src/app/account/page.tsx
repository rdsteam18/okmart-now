import type { Metadata } from "next";
import { AccountDashboardView } from "@/components/account/account-dashboard-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return (
    <AccountDashboardView authConfig={authConfig} isDemoMode={isDemoMode} />
  );
}
