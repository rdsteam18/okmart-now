import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function InventoryPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="inventory" />
    </AdminShell>
  );
}
