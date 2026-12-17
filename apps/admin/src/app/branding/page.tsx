import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function BrandingPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="branding" />
    </AdminShell>
  );
}
