import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ExpensesPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="expenses" />
    </AdminShell>
  );
}
