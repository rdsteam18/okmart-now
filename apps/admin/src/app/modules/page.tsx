import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ModulesPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="modules" />
    </AdminShell>
  );
}
