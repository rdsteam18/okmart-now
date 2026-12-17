import { AdminDashboardView } from "@/components/dashboard/admin-dashboard-view";
import { AdminShell } from "@/components/shell/admin-shell";
import { getAdminAdapterData } from "@/lib/adapters/admin-adapter";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const data = getAdminAdapterData();

  return (
    <AdminShell>
      <AdminDashboardView snapshots={data.snapshots} />
    </AdminShell>
  );
}
