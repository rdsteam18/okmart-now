import type { Metadata } from "next";
import { FutureModuleFoundationView } from "@/components/account/future-module-foundation-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountOrdersPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return (
    <FutureModuleFoundationView
      kind="orders"
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    />
  );
}
