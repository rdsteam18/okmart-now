import { OrdersWorkspace } from "@/components/ops/orders-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function OrdersPage() {
  return (
    <AdminShell>
      <OrdersWorkspace />
    </AdminShell>
  );
}
