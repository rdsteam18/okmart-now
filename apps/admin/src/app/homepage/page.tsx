import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function HomepagePage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="homepage" />
    </AdminShell>
  );
}
