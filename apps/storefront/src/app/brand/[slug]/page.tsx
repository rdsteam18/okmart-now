import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogEmptyState } from "@/components/catalog/catalog-empty-state";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { CatalogListingView } from "@/components/catalog/catalog-listing-view";
import { getBrandListingData } from "@/lib/adapters/storefront-data-adapter";
import type { RawCatalogSearchParams } from "@/lib/catalog/query";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getBrandListingData(slug, {}, "en");

  if (data.notFound || !data.brand) {
    return {
      title: "Brand — OKmart Now",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${data.brand.name} — OKmart Now`,
    description: `Browse demonstration products under ${data.brand.name} in OKmart Now.`,
    alternates: { canonical: `/brand/${data.brand.slug}` },
    robots: { index: false, follow: false },
  };
}

export default async function BrandSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawCatalogSearchParams>;
}) {
  const [{ slug }, rawSearchParams] = await Promise.all([params, searchParams]);

  const data = getBrandListingData(slug, rawSearchParams, "en");

  if (data.notFound) {
    notFound();
  }

  if (!data.isDemoMode || !data.brand || !data.result) {
    return (
      <CatalogLayout
        title={{ en: "Brand", hi: "ब्रांड" }}
        breadcrumbs={[{ label: { en: "Brands", hi: "ब्रांड" }, href: "/brands" }]}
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

  return (
    <CatalogLayout
      title={data.brand.name}
      subtitle={{
        en: "Brand tiles and product groupings are demonstration fixtures only and do not imply commercial partnerships.",
        hi: "ब्रांड और उत्पाद समूह केवल प्रदर्शन के लिए हैं और व्यावसायिक साझेदारी का संकेत नहीं देते।",
      }}
      breadcrumbs={[
        { label: { en: "Brands", hi: "ब्रांड" }, href: "/brands" },
        { label: data.brand.name },
      ]}
      isDemoMode={data.isDemoMode}
    >
      <CatalogListingView
        result={data.result}
        allCategories={data.allCategories}
        allBrands={data.allBrands}
        showBrandFilter={false}
        lockBrand
      />
    </CatalogLayout>
  );
}
