import type { Metadata } from "next";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { SearchView } from "@/components/catalog/search-view";
import { getSearchListingData } from "@/lib/adapters/storefront-data-adapter";
import type { RawCatalogSearchParams } from "@/lib/catalog/query";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Catalog — OKmart Now",
  description:
    "Search demonstration grocery products by name, Hindi/Hinglish alias, brand, category, SKU, or barcode.",
  robots: { index: false, follow: false },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<RawCatalogSearchParams>;
}) {
  const rawParams = await searchParams;
  const data = getSearchListingData(rawParams, "en");

  return (
    <CatalogLayout
      title={{ en: "Search Catalog", hi: "कैटलॉग खोजें" }}
      breadcrumbs={[{ label: { en: "Search", hi: "खोज" } }]}
      isDemoMode={data.isDemoMode}
    >
      <SearchView
        isDemoMode={data.isDemoMode}
        hasQuery={data.hasQuery}
        query={data.query}
        popularSearches={data.popularSearches}
        allCategories={data.allCategories}
        allBrands={data.allBrands}
        result={data.result}
      />
    </CatalogLayout>
  );
}
