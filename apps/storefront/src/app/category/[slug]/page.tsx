import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogEmptyState } from "@/components/catalog/catalog-empty-state";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { CatalogListingView } from "@/components/catalog/catalog-listing-view";
import { CategorySidebar } from "@/components/catalog/category-sidebar";
import { getCategoryListingData } from "@/lib/adapters/storefront-data-adapter";
import type { RawCatalogSearchParams } from "@/lib/catalog/query";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getCategoryListingData(slug, {}, "en");

  if (data.notFound || !data.category) {
    return {
      title: "Category — OKmart Now",
      robots: { index: false, follow: false },
    };
  }

  const titleName = data.activeSubcategory
    ? `${data.activeSubcategory.name.en} · ${data.category.name.en}`
    : data.category.name.en;

  return {
    title: `${titleName} — OKmart Now`,
    description:
      data.category.description?.en ??
      `Browse ${data.category.name.en} products in OKmart Now.`,
    alternates: { canonical: `/category/${data.category.slug}` },
    robots: { index: false, follow: false },
  };
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawCatalogSearchParams>;
}) {
  const [{ slug }, rawSearchParams] = await Promise.all([params, searchParams]);

  const data = getCategoryListingData(slug, rawSearchParams, "en");

  if (data.notFound) {
    notFound();
  }

  if (!data.isDemoMode || !data.category || !data.result) {
    return (
      <CatalogLayout
        title={{ en: "Category", hi: "श्रेणी" }}
        breadcrumbs={[
          { label: { en: "Categories", hi: "श्रेणियाँ" }, href: "/categories" },
        ]}
        isDemoMode={false}
      >
        <CatalogEmptyState
          title="Storefront Ready for Merchant Configuration"
          description="No active database catalog is connected in this environment yet."
          actionLabel="Back to Storefront Home"
          actionHref="/"
        />
      </CatalogLayout>
    );
  }

  const breadcrumbs = [
    { label: { en: "Categories", hi: "श्रेणियाँ" }, href: "/categories" },
    {
      label: data.category.name,
      href: data.activeSubcategory
        ? `/category/${data.category.slug}`
        : undefined,
    },
    ...(data.activeSubcategory ? [{ label: data.activeSubcategory.name }] : []),
  ];

  const pageTitle = data.activeSubcategory
    ? data.activeSubcategory.name
    : data.category.name;

  return (
    <CatalogLayout
      title={pageTitle}
      subtitle={data.category.description}
      breadcrumbs={breadcrumbs}
      isDemoMode={data.isDemoMode}
    >
      <CatalogListingView
        result={data.result}
        allCategories={data.allCategories}
        allBrands={data.allBrands}
        categorySidebar={
          <CategorySidebar
            category={data.category}
            allCategories={data.allCategories}
            activeSubcategorySlug={data.activeSubcategory?.slug}
          />
        }
        showCategoryFilter={false}
        lockCategory
      />
    </CatalogLayout>
  );
}
