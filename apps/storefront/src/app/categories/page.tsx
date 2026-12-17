import type { Metadata } from "next";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { CategoryDirectoryView } from "@/components/catalog/category-directory-view";
import { getCatalogSnapshot } from "@/lib/adapters/storefront-data-adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Grocery Categories — OKmart Now",
  description:
    "Browse grocery categories and subcategories in the OKmart Now demonstration catalog.",
  alternates: { canonical: "/categories" },
  robots: { index: false, follow: false },
};

export default function CategoriesPage() {
  const snapshot = getCatalogSnapshot();

  return (
    <CatalogLayout
      title={{ en: "All Grocery Categories", hi: "सभी किराना श्रेणियाँ" }}
      subtitle={{
        en: "Browse 12 demonstration grocery aisles and their subcategories.",
        hi: "12 प्रदर्शन किराना श्रेणियाँ और उनकी उप-श्रेणियाँ देखें।",
      }}
      breadcrumbs={[{ label: { en: "Categories", hi: "श्रेणियाँ" } }]}
      isDemoMode={snapshot.isDemoMode}
    >
      <CategoryDirectoryView
        categories={snapshot.categories}
        isDemoMode={snapshot.isDemoMode}
      />
    </CatalogLayout>
  );
}
