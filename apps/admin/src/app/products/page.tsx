import { ProductsWorkspace } from "@/components/ops/products-workspace";
import { AdminShell } from "@/components/shell/admin-shell";

export default function ProductsPage() {
  return (
    <AdminShell>
      <ProductsWorkspace />
    </AdminShell>
  );
}
