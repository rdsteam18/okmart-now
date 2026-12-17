import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Brand — OKmart Now",
  robots: { index: false, follow: false },
};

export default async function BrandSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      title={`Brand: ${decodeURIComponent(slug)}`}
      description="Brand product listing foundation."
      plannedPhase="Planned in B3.3"
    />
  );
}
