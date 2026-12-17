import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/shell/placeholder-page";

export const metadata: Metadata = {
  title: "Search — OKmart Now",
  robots: { index: false, follow: false },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  return (
    <PlaceholderPage
      title="Search"
      description="Global product search foundation."
      plannedPhase="Planned in B3.3"
      extraNote={
        query
          ? `Search query received: "${query}". Product search, typo tolerance, and Hinglish matching will be added in B3.3.`
          : "No search query entered yet. Use the header search bar to test query routing."
      }
    />
  );
}
