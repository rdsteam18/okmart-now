import { PaymentsWorkspace } from "@/components/ops/payments-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function PaymentsPage() {
  return (
    <AdminShell>
      <PaymentsWorkspace />
    </AdminShell>
  );
}
