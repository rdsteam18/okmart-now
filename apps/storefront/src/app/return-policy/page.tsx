import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Return Policy — OKmart Now",
  robots: { index: false, follow: false },
};

export default function ReturnPolicyPage() {
  return (
    <PlaceholderPage
      title="Return & Refund Policy"
      description="Merchant return, cancellation, and refund policy placeholder."
      plannedPhase="Merchant Settings (B4)"
    />
  );
}
