import type { Metadata } from "next";
import { WishlistView } from "@/components/account/wishlist-view";
import { getWishlistAdapterData } from "@/lib/adapters/orders-khata-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishlist — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountWishlistPage() {
  const { authConfig, isDemoMode, productsById } = getWishlistAdapterData();

  return (
    <WishlistView
      authConfig={authConfig}
      isDemoMode={isDemoMode}
      productsById={productsById}
    />
  );
}
