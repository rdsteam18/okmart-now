import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Category — OKmart Now",
  robots: { index: false, follow: false },
};

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      title={`Category: ${decodeURIComponent(slug)}`}
      description="Category product listing foundation."
      plannedPhase="Planned in B3.3"
    />
  );
}
