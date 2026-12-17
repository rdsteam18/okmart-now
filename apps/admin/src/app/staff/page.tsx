import { StaffWorkspace } from "@/components/config/system-admin-workspaces";
import { AdminShell } from "@/components/shell/admin-shell";

export default function StaffPage() {
  return (
    <AdminShell>
      <StaffWorkspace />
    </AdminShell>
  );
}
