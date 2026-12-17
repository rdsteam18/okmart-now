import type { Metadata } from "next";
import { AddressEditView } from "@/components/account/address-book-views";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Address — OKmart Now",
  robots: { index: false, follow: false },
};

interface AccountEditAddressPageProps {
  params: Promise<{ id: string }>;
}

export default async function AccountEditAddressPage({
  params,
}: AccountEditAddressPageProps) {
  const { authConfig, isDemoMode } = getAuthAdapterData();
  const { id } = await params;

  return (
    <AddressEditView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      addressId={decodeURIComponent(id)}
    />
  );
}
