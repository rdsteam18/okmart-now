import type { Metadata } from "next";
import { VerifyView } from "@/components/auth/verify-view";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verify Email — OKmart Now",
  robots: { index: false, follow: false },
};

interface VerifyPageProps {
  searchParams: Promise<{ status?: string }>;
}

export default async function VerifyPage({ searchParams }: VerifyPageProps) {
  const { authConfig, isDemoMode } = getAuthAdapterData();
  const params = await searchParams;

  return (
    <VerifyView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      statusParam={
        typeof params.status === "string" ? params.status : undefined
      }
    />
  );
}
