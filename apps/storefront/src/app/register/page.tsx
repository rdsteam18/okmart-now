import type { Metadata } from "next";
import { UnifiedAuthCard } from "@/components/auth/unified-auth-card";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account — OKmart Now",
  robots: { index: false, follow: false },
};

interface RegisterPageProps {
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { authConfig, isDemoMode } = getAuthAdapterData();
  const params = await searchParams;

  return (
    <UnifiedAuthCard
      defaultMode="register"
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      returnTo={
        typeof params.returnTo === "string" ? params.returnTo : undefined
      }
    />
  );
}
