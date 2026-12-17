import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Terms of Use — OKmart Now",
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <PlaceholderPage
      title="Terms of Use"
      description="Merchant storefront terms of use placeholder."
      plannedPhase="Legal Baseline (B4–B5)"
    />
  );
}
