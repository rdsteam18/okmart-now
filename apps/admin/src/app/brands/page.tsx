import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function BrandsPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="brands" />
    </AdminShell>
  );
}
