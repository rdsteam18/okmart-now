import { BrandingWorkspace } from "@/components/config/branding-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function BrandingPage() {
  return (
    <AdminShell>
      <BrandingWorkspace />
    </AdminShell>
  );
}
