import { Skeleton, cn } from "@okmart/ui";
import { ProductCard } from "@/components/catalog/product-card";
import type { Product } from "@/lib/catalog/types";

interface ProductGridProps {
  products: Product[];
  hasSidebar?: boolean;
  className?: string;
}

export function ProductGrid({
  products,
  hasSidebar = false,
  className,
}: ProductGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3",
        hasSidebar
          ? "md:grid-cols-3 xl:grid-cols-4"
          : "md:grid-cols-4 lg:grid-cols-5",
        className,
      )}
    >
      {products.map((product, idx) => (
        <ProductCard key={product.id} product={product} priority={idx < 4} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({
  count = 8,
  hasSidebar = false,
}: {
  count?: number;
  hasSidebar?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3",
        hasSidebar
          ? "md:grid-cols-3 xl:grid-cols-4"
          : "md:grid-cols-4 lg:grid-cols-5",
      )}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-2.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3"
        >
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-8 w-full" />
        </div>
      ))}
    </div>
  );
}
