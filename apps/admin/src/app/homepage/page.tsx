import { HomepageBannersWorkspace } from "@/components/config/homepage-banners-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function HomepagePage() {
  return (
    <AdminShell>
      <HomepageBannersWorkspace />
    </AdminShell>
  );
}
