import type { Metadata } from "next";
import { PrivacyDataView } from "@/components/account/privacy-data-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy & Data — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountPrivacyPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return <PrivacyDataView authConfig={authConfig} isDemoMode={isDemoMode} />;
}
