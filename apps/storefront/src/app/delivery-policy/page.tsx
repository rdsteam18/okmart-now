import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Delivery Policy — OKmart Now",
  robots: { index: false, follow: false },
};

export default function DeliveryPolicyPage() {
  return (
    <PlaceholderPage
      title="Delivery Policy"
      description="Merchant delivery zone, slot, and fee policy placeholder."
      plannedPhase="Merchant Settings (B4)"
    />
  );
}
