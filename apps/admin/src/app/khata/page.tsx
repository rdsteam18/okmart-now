import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function KhataPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="khata" />
    </AdminShell>
  );
}
