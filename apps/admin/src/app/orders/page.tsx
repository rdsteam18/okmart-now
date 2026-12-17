import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function OrdersPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="orders" />
    </AdminShell>
  );
}
