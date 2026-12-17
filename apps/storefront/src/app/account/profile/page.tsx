import type { Metadata } from "next";
import { ProfileEditorView } from "@/components/account/profile-editor-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profile — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountProfilePage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return <ProfileEditorView authConfig={authConfig} isDemoMode={isDemoMode} />;
}
