import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogEmptyState } from "@/components/catalog/catalog-empty-state";
import { CatalogLayout } from "@/components/catalog/catalog-layout";
import { ProductDetailView } from "@/components/product/product-detail-view";
import { getProductDetailData } from "@/lib/adapters/storefront-data-adapter";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getProductDetailData(slug);

  if (data.notFound || !data.product) {
    return {
      title: "Product — OKmart Now",
      robots: { index: false, follow: false },
    };
  }

  const title = `${data.product.name.en} — ${data.product.brandName} | OKmart Now`;
  const description =
    data.product.details?.description?.en ??
    `${data.product.name.en} (${data.product.brandName}) in the OKmart Now demonstration catalog.`;

  return {
    title,
    description,
    alternates: { canonical: `/product/${data.product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/product/${data.product.slug}`,
      images: [
        {
          url: data.product.image.src,
          width: data.product.image.width,
          height: data.product.image.height,
          alt: data.product.image.alt.en,
        },
      ],
    },
    // Demo inventory stays non-indexed; structured Product JSON-LD is reserved for verified B4 merchant catalogs.
    robots: { index: false, follow: false },
  };
}

export default async function ProductSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string | string[] }>;
}) {
  const [{ slug }, rawQuery] = await Promise.all([params, searchParams]);
  const data = getProductDetailData(slug);

  if (data.notFound) {
    notFound();
  }

  if (!data.isDemoMode || !data.product) {
    return (
      <CatalogLayout
        title={{ en: "Product Details", hi: "उत्पाद विवरण" }}
        breadcrumbs={[{ label: { en: "Product", hi: "उत्पाद" } }]}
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

  const variantParam =
    typeof rawQuery.variant === "string"
      ? rawQuery.variant
      : Array.isArray(rawQuery.variant)
        ? rawQuery.variant[0]
        : undefined;

  return (
    <ProductDetailView
      product={data.product}
      category={data.category}
      subcategory={data.subcategory}
      initialVariantId={variantParam}
      relatedProducts={data.relatedProducts}
      allProductsById={data.allProductsById}
      isDemoMode={data.isDemoMode}
    />
  );
}
