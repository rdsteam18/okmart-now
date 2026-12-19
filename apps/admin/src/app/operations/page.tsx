import Link from "next/link";
import { Operations } from "@/components/control/operations";
export default function OperationsPage() {
  return (
    <main className="max-w-5xl mx-auto px-3 py-7 space-y-4">
      <Link href="/" className="text-sm font-semibold text-primary">
        ← Admin
      </Link>
      <h1 className="text-2xl font-bold">Store operations</h1>
      <Operations />
    </main>
  );
}
