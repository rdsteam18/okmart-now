import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function DeliveryPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="delivery" />
    </AdminShell>
  );
}
