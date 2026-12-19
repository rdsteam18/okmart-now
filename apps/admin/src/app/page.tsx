import { AdminDashboardView } from "@/components/dashboard/admin-dashboard-view";
import { AdminShell } from "@/components/shell/admin-shell";
import { getAdminAdapterData } from "@/lib/adapters/admin-adapter";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const data = getAdminAdapterData();

  return (
    <AdminShell>
      <a
        className="inline-block font-semibold text-primary underline mb-4"
        href="/operations"
      >
        Store features · Delivery partners · POS setup
      </a>
      <AdminDashboardView snapshots={data.snapshots} />
    </AdminShell>
  );
}
