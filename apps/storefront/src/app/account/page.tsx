import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Account — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <PlaceholderPage
      title="Customer Account"
      description="Profile, saved addresses, orders, and wishlist foundation."
      plannedPhase="Planned in B3.6–B3.7"
    />
  );
}
