import { notFound } from "next/navigation";
import { DesignSystemPreview } from "@okmart/ui/preview";

export default function StorefrontDevPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DesignSystemPreview appLabel="Customer Storefront" />;
}
