import type { Metadata } from "next";
import { SettingsView } from "@/components/account/settings-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account Settings — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountSettingsPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return <SettingsView authConfig={authConfig} isDemoMode={isDemoMode} />;
}
