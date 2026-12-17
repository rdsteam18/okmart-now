import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SettingsPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="settings" />
    </AdminShell>
  );
}
