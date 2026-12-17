import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SecurityPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="security" />
    </AdminShell>
  );
}
