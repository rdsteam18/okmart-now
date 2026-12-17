import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function CustomersPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="customers" />
    </AdminShell>
  );
}
