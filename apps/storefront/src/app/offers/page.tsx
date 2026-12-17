import type { Metadata } from "next";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { OffersView } from "@/components/catalog/offers-view";
import { getOffersListingData } from "@/lib/adapters/storefront-data-adapter";
import type { RawCatalogSearchParams } from "@/lib/catalog/query";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Offers & Daily Deals — OKmart Now",
  description:
    "Browse configured daily deals and sample MRP discount items in OKmart Now.",
  alternates: { canonical: "/offers" },
  robots: { index: false, follow: false },
};

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<RawCatalogSearchParams>;
}) {
  const rawParams = await searchParams;
  const data = getOffersListingData(rawParams, "en");

  return (
    <CatalogLayout
      title={{ en: "Offers & Daily Deals", hi: "ऑफ़र और दैनिक डील्स" }}
      subtitle={{
        en: "Products with sample MRP comparison savings and configured daily deal picks.",
        hi: "डेमो MRP तुलना बचत और चयनित दैनिक ऑफ़र वाले उत्पाद।",
      }}
      badgeText={{ en: "Daily Deals", hi: "दैनिक ऑफ़र" }}
      breadcrumbs={[{ label: { en: "Offers", hi: "ऑफ़र" } }]}
      isDemoMode={data.isDemoMode}
    >
      <OffersView
        isDemoMode={data.isDemoMode}
        banners={data.banners}
        allCategories={data.allCategories}
        allBrands={data.allBrands}
        result={data.result}
      />
    </CatalogLayout>
  );
}
