import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Privacy Policy — OKmart Now",
  robots: { index: false, follow: false },
};

export default function PrivacyPolicyPage() {
  return (
    <PlaceholderPage
      title="Privacy Policy"
      description="Merchant privacy policy and customer data rights placeholder."
      plannedPhase="Legal Baseline (B4–B5)"
    />
  );
}
