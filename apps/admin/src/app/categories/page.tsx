import { CategoriesWorkspace } from "@/components/ops/categories-brands-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function CategoriesPage() {
  return (
    <AdminShell>
      <CategoriesWorkspace />
    </AdminShell>
  );
}
