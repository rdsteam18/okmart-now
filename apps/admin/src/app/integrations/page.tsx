import { IntegrationsWorkspace } from "@/components/config/system-admin-workspaces";
import { AdminShell } from "@/components/shell/admin-shell";

export default function IntegrationsPage() {
  return (
    <AdminShell>
      <IntegrationsWorkspace />
    </AdminShell>
  );
}
