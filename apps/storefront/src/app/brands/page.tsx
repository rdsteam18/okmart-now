import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Brands — OKmart Now",
  robots: { index: false, follow: false },
};

export default function BrandsPage() {
  return (
    <PlaceholderPage
      title="Brands"
      description="Brand directory foundation."
      plannedPhase="Planned in B3.3"
    />
  );
}
