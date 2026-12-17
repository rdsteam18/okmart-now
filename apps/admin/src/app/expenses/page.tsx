import { ExpensesWorkspace } from "@/components/config/finance-reports-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ExpensesPage() {
  return (
    <AdminShell>
      <ExpensesWorkspace />
    </AdminShell>
  );
}
