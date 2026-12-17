import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "FAQ — OKmart Now",
  robots: { index: false, follow: false },
};

export default function FaqPage() {
  return (
    <PlaceholderPage
      title="Frequently Asked Questions"
      description="Customer help articles and store FAQs placeholder."
      plannedPhase="Merchant Settings (B4)"
    />
  );
}
