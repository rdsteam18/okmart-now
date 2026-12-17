import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Product — OKmart Now",
  robots: { index: false, follow: false },
};

export default async function ProductSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      title={`Product: ${decodeURIComponent(slug)}`}
      description="Product detail and variant selector foundation."
      plannedPhase="Planned in B3.4"
    />
  );
}
