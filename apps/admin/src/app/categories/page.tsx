import { AdminModulePlaceholderView } from "@/components/modules/admin-module-views";
import { AdminShell } from "@/components/shell/admin-shell";

export default function CategoriesPage() {
  return (
    <AdminShell>
      <AdminModulePlaceholderView itemId="categories" />
    </AdminShell>
  );
}
