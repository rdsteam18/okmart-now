import type { Metadata } from "next";
import { ForgotPasswordView } from "@/components/auth/forgot-password-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forgot Password — OKmart Now",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return <ForgotPasswordView authConfig={authConfig} isDemoMode={isDemoMode} />;
}
