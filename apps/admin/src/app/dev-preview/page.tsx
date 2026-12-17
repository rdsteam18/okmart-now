import { notFound } from "next/navigation";
import { DesignSystemPreview } from "@okmart/ui/preview";

export default function AdminDevPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DesignSystemPreview appLabel="Admin Panel" />;
}
