import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Contact — OKmart Now",
  robots: { index: false, follow: false },
};

export default function ContactPage() {
  return (
    <PlaceholderPage
      title="Contact Support"
      description="Merchant customer support details will appear here once configured."
      plannedPhase="Merchant Settings (B4)"
    />
  );
}
