import type { Metadata } from "next";
import { BrandDirectoryView } from "@/components/catalog/brand-directory-view";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { getCatalogSnapshot } from "@/lib/adapters/storefront-data-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Browse Brands — OKmart Now",
  description:
    "Explore demonstration grocery brands in the OKmart Now catalog.",
  alternates: { canonical: "/brands" },
  robots: { index: false, follow: false },
};

export default function BrandsPage() {
  const snapshot = getCatalogSnapshot();
  const counts: Record<string, number> = {};
  for (const product of snapshot.products) {
    counts[product.brandSlug] = (counts[product.brandSlug] ?? 0) + 1;
  }

  return (
    <CatalogLayout
      title={{ en: "Browse Brands", hi: "ब्रांड देखें" }}
      subtitle={{
        en: "Explore demonstration catalog brands. Brand listings do not imply commercial partnerships.",
        hi: "प्रदर्शन कैटलॉग ब्रांड देखें। ब्रांड सूची व्यावसायिक साझेदारी का संकेत नहीं देती।",
      }}
      breadcrumbs={[{ label: { en: "Brands", hi: "ब्रांड" } }]}
      isDemoMode={snapshot.isDemoMode}
    >
      <BrandDirectoryView
        brands={snapshot.brands}
        productCountsByBrand={counts}
        isDemoMode={snapshot.isDemoMode}
      />
    </CatalogLayout>
  );
}
