import type { Metadata } from "next";
import { UnifiedAuthCard } from "@/components/auth/unified-auth-card";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In — OKmart Now",
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<{ returnTo?: string; reason?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { authConfig, isDemoMode } = getAuthAdapterData();
  const params = await searchParams;

  return (
    <UnifiedAuthCard
      defaultMode="login"
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      returnTo={
        typeof params.returnTo === "string" ? params.returnTo : undefined
      }
      reason={typeof params.reason === "string" ? params.reason : undefined}
    />
  );
}
