import { CouponsWorkspace } from "@/components/config/marketing-delivery-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function CouponsPage() {
  return (
    <AdminShell>
      <CouponsWorkspace />
    </AdminShell>
  );
}
