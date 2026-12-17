import { InventoryWorkspace } from "@/components/ops/inventory-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function InventoryPage() {
  return (
    <AdminShell>
      <InventoryWorkspace />
    </AdminShell>
  );
}
