import type { Metadata } from "next";
import { AddressCreateView } from "@/components/account/address-book-views";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Address — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountNewAddressPage() {
  const { authConfig, isDemoMode } = getAuthAdapterData();

  return <AddressCreateView authConfig={authConfig} isDemoMode={isDemoMode} />;
}
