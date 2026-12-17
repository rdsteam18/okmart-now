import { CustomersWorkspace } from "@/components/ops/customers-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function CustomersPage() {
  return (
    <AdminShell>
      <CustomersWorkspace />
    </AdminShell>
  );
}
