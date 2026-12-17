import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ReportsPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="reports" />
    </AdminShell>
  );
}
