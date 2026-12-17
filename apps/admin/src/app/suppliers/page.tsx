import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SuppliersPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="suppliers" />
    </AdminShell>
  );
}
