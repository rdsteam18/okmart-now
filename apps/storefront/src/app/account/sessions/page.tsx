import type { Metadata } from "next";
import { SessionsSecurityView } from "@/components/account/sessions-security-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Security & Sessions — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountSessionsPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return (
    <SessionsSecurityView authConfig={authConfig} isDemoMode={isDemoMode} />
  );
}
