import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "About Us — OKmart Now",
  robots: { index: false, follow: false },
};

export default function AboutPage() {
  return (
    <PlaceholderPage
      title="About Us"
      description="Store overview and merchant details placeholder."
      plannedPhase="Merchant Settings (B4)"
    />
  );
}
