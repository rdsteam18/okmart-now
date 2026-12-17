import { ModulesWorkspace } from "@/components/config/system-admin-workspaces";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ModulesPage() {
  return (
    <AdminShell>
      <ModulesWorkspace />
    </AdminShell>
  );
}
