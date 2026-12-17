import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Categories — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CategoriesPage() {
  return (
    <PlaceholderPage
      title="Categories"
      description="Grocery category directory foundation."
      plannedPhase="Planned in B3.3"
    />
  );
}
