import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function PaymentsPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="payments" />
    </AdminShell>
  );
}
