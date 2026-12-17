import type { Product } from "./types";
import { isProductAvailable } from "./query";

/**
 * Deterministically selects related products using:
 * 1. Explicit configured `relatedProductIds`
 * 2. Matching subcategory
 * 3. Matching category
 * 4. Matching brand
 * Always excludes `product.id` and disabled items, and avoids duplicates.
 */
export function getRelatedProducts(
  product: Product,
  allProducts: Product[],
  limit = 8,
): Product[] {
  const safeLimit = Math.max(1, Math.min(limit, 16));
  const seen = new Set<string>([product.id]);
  const byId = new Map<string, Product>();

  for (const item of allProducts) {
    if (item.visible === false) continue;
    byId.set(item.id, item);
  }

  const ordered: Product[] = [];
  const pushUnique = (candidate: Product | undefined) => {
    if (!candidate || seen.has(candidate.id) || candidate.visible === false) {
      return;
    }
    seen.add(candidate.id);
    ordered.push(candidate);
  };

  for (const refId of product.relatedProductIds ?? []) {
    pushUnique(byId.get(refId));
  }

  const sortBucket = (list: Product[]): Product[] =>
    [...list].sort((a, b) => {
      const aAvail = isProductAvailable(a);
      const bAvail = isProductAvailable(b);
      if (aAvail !== bAvail) return aAvail ? -1 : 1;
      return a.id.localeCompare(b.id);
    });

  if (product.subcategorySlug) {
    const sameSub = sortBucket(
      allProducts.filter(
        (p) =>
          !seen.has(p.id) &&
          p.visible !== false &&
          p.subcategorySlug === product.subcategorySlug,
      ),
    );
    sameSub.forEach(pushUnique);
  }

  const sameCat = sortBucket(
    allProducts.filter(
      (p) =>
        !seen.has(p.id) &&
        p.visible !== false &&
        p.categorySlug === product.categorySlug,
    ),
  );
  sameCat.forEach(pushUnique);

  const sameBrand = sortBucket(
    allProducts.filter(
      (p) =>
        !seen.has(p.id) &&
        p.visible !== false &&
        p.brandSlug === product.brandSlug,
    ),
  );
  sameBrand.forEach(pushUnique);

  return ordered.slice(0, safeLimit);
}
