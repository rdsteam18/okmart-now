import { DeliveryWorkspace } from "@/components/config/marketing-delivery-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function DeliveryPage() {
  return (
    <AdminShell>
      <DeliveryWorkspace />
    </AdminShell>
  );
}
