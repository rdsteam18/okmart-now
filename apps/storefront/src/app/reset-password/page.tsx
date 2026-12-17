import type { Metadata } from "next";
import { ResetPasswordView } from "@/components/auth/reset-password-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password — OKmart Now",
  robots: { index: false, follow: false },
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string; status?: string }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { authConfig, isDemoMode } = getAuthAdapterData();
  const params = await searchParams;

  return (
    <ResetPasswordView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      tokenParam={typeof params.token === "string" ? params.token : undefined}
      statusParam={
        typeof params.status === "string" ? params.status : undefined
      }
    />
  );
}
