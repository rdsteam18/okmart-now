import type { Metadata } from "next";
import { AddressBookListView } from "@/components/account/address-book-views";
import { getAuthAdapterData } from "@/lib/adapters/auth-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Addresses — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountAddressesPage() {
  const { authConfig, checkoutConfig, isDemoMode } = getAuthAdapterData();

  return (
    <AddressBookListView
      authConfig={authConfig}
      checkoutConfig={checkoutConfig}
      isDemoMode={isDemoMode}
    />
  );
}
