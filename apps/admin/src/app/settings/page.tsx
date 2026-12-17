import { StoreSettingsWorkspace } from "@/components/config/store-settings-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function SettingsPage() {
  return (
    <AdminShell>
      <StoreSettingsWorkspace />
    </AdminShell>
  );
}
