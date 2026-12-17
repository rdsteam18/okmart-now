import { SuppliersPurchasesWorkspace } from "@/components/config/finance-reports-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SuppliersPage() {
  return (
    <AdminShell>
      <SuppliersPurchasesWorkspace />
    </AdminShell>
  );
}
