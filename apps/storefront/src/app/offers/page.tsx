import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Offers — OKmart Now",
  robots: { index: false, follow: false },
};

export default function OffersPage() {
  return (
    <PlaceholderPage
      title="Offers"
      description="Promotional offers and daily deals foundation."
      plannedPhase="Planned in B3.2–B3.5"
    />
  );
}
