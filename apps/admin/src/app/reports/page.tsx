import { ReportsWorkspace } from "@/components/config/finance-reports-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ReportsPage() {
  return (
    <AdminShell>
      <ReportsWorkspace />
    </AdminShell>
  );
}
