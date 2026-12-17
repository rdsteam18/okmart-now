import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function IntegrationsPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="integrations" />
    </AdminShell>
  );
}
