import { SecurityWorkspace } from "@/components/config/system-admin-workspaces";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SecurityPage() {
  return (
    <AdminShell>
      <SecurityWorkspace />
    </AdminShell>
  );
}
