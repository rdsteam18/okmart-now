import { KhataWorkspace } from "@/components/ops/khata-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function KhataPage() {
  return (
    <AdminShell>
      <KhataWorkspace />
    </AdminShell>
  );
}
