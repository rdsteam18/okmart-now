import type { Metadata } from "next";
import { HomepageRenderer } from "@/components/home/homepage-renderer";
import { getStorefrontHomepageData } from "@/lib/adapters/storefront-data-adapter";

export function generateMetadata(): Metadata {
  const data = getStorefrontHomepageData();
  return {
    title: "OKmart Now — Grocery Commerce Storefront",
    description:
      "Dynamic white-label grocery commerce storefront developed by DJP TECH.",
    robots:
      data.isDemoMode || !data.hasDatabaseConnection
        ? { index: false, follow: false }
        : undefined,
  };
}

export default function StorefrontHomePage() {
  const data = getStorefrontHomepageData();
  const isDev = process.env.NODE_ENV !== "production";

  return <HomepageRenderer data={data} isDev={isDev} />;
}
