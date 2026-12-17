import type { Metadata } from "next";
import { FutureModuleFoundationView } from "@/components/account/future-module-foundation-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Khata — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountKhataPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return (
    <FutureModuleFoundationView
      kind="khata"
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    />
  );
}
