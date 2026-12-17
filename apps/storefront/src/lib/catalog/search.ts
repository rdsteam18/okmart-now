import { getLocalizedText } from "./format";
import type {
  Brand,
  CatalogLocale,
  Category,
  Product,
  Subcategory,
} from "./types";

export const MAX_SEARCH_QUERY_LENGTH = 100;

export function normalizeSearchText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return (
    raw
      .slice(0, MAX_SEARCH_QUERY_LENGTH)
      .normalize("NFC")
      // Normalize Devanagari nukta so Hindi queries with/without nukta match cleanly.
      .replace(/\u093c/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim()
  );
}

export function tokenizeSearchText(normalized: string): string[] {
  if (!normalized) return [];
  return normalized
    .split(/[\s,.;:/()\-–—]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr: number[] = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(
        (prev[j] ?? m) + 1,
        (curr[j - 1] ?? n) + 1,
        (prev[j - 1] ?? m) + cost,
      );
    }
    prev = curr;
  }
  return prev[n] ?? Math.max(m, n);
}

function getMaxFuzzyDistance(tokenLength: number): number {
  // Never run fuzzy matching on 1..3 char queries to avoid noisy matches.
  if (tokenLength < 4) return 0;
  if (tokenLength <= 5) return 1;
  return 2;
}

function hasFuzzyTokenMatch(queryToken: string, words: string[]): boolean {
  const maxDist = getMaxFuzzyDistance(queryToken.length);
  if (maxDist === 0) return false;

  for (const word of words) {
    if (word.length < 3) continue;
    if (Math.abs(word.length - queryToken.length) > maxDist) continue;
    if (levenshteinDistance(queryToken, word) <= maxDist) {
      return true;
    }
  }
  return false;
}

export interface ProductSearchContext {
  categoriesBySlug: Record<string, Category>;
  subcategoriesBySlug: Record<string, Subcategory>;
}

/**
 * Predictable relevance scoring (higher is better; 0 means no match):
 * 1. Exact SKU or barcode match (>= 1000)
 * 2. Exact product name match (>= 800)
 * 3. Product name prefix match (>= 600)
 * 4. Product name token match (>= 400)
 * 5. Brand, category, subcategory, and alias match (>= 200)
 * 6. Bounded fuzzy match for >= 4 char tokens (>= 50)
 */
export function scoreProductMatch(
  product: Product,
  rawQuery: string,
  context?: ProductSearchContext,
): number {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 0;

  const skuNorm = normalizeSearchText(product.sku);
  const barcodeNorm = normalizeSearchText(product.barcode);
  if ((skuNorm && skuNorm === q) || (barcodeNorm && barcodeNorm === q)) {
    return 1000;
  }

  const nameEn = normalizeSearchText(product.name.en);
  const nameHi = normalizeSearchText(product.name.hi);
  if (nameEn === q || (nameHi && nameHi === q)) {
    return 800;
  }

  if (nameEn.startsWith(q) || (nameHi && nameHi.startsWith(q))) {
    return 650;
  }

  const queryTokens = tokenizeSearchText(q);
  if (queryTokens.length === 0) return 0;

  const nameWords = [
    ...tokenizeSearchText(nameEn),
    ...tokenizeSearchText(nameHi),
  ];

  // Prefix of any word inside product name
  const hasNameWordPrefix = queryTokens.every((t) =>
    nameWords.some((w) => w.startsWith(t)),
  );
  if (hasNameWordPrefix) {
    return nameWords.some((w) => w.startsWith(queryTokens[0] ?? ""))
      ? 600
      : 500;
  }

  // Token substring match in product name
  const nameCombined = `${nameEn} ${nameHi}`.trim();
  if (queryTokens.every((t) => nameCombined.includes(t))) {
    return 420;
  }

  // Category / subcategory / brand / alias exact or token matches
  const cat = context?.categoriesBySlug[product.categorySlug];
  const sub = product.subcategorySlug
    ? context?.subcategoriesBySlug[product.subcategorySlug]
    : undefined;

  const aliasList = (product.aliases ?? [])
    .map((a) => normalizeSearchText(a))
    .filter(Boolean);
  const brandNorm = normalizeSearchText(product.brandName);
  const catEn = normalizeSearchText(cat?.name.en);
  const catHi = normalizeSearchText(cat?.name.hi);
  const subEn = normalizeSearchText(sub?.name.en);
  const subHi = normalizeSearchText(sub?.name.hi);

  if (
    aliasList.includes(q) ||
    brandNorm === q ||
    catEn === q ||
    (catHi && catHi === q) ||
    subEn === q ||
    (subHi && subHi === q)
  ) {
    return 320;
  }

  const secondaryFields = [
    ...aliasList,
    brandNorm,
    catEn,
    catHi,
    subEn,
    subHi,
    skuNorm,
    barcodeNorm,
  ].filter(Boolean);

  const secondaryWords = secondaryFields.flatMap((f) => tokenizeSearchText(f));
  const allSearchableCombined = `${nameCombined} ${secondaryFields.join(" ")}`;

  const allTokensExactOrSubstring = queryTokens.every(
    (t) =>
      nameWords.some((w) => w.includes(t)) ||
      secondaryWords.some((w) => w.includes(t)) ||
      allSearchableCombined.includes(t),
  );
  if (allTokensExactOrSubstring) {
    return 240;
  }

  // Fuzzy match (strictly guarded for >= 4 char tokens)
  const candidateWords = [...nameWords, ...secondaryWords];
  const allTokensMatchWithFuzzy = queryTokens.every(
    (t) =>
      candidateWords.some((w) => w.includes(t)) ||
      hasFuzzyTokenMatch(t, candidateWords),
  );
  if (allTokensMatchWithFuzzy) {
    return 60;
  }

  return 0;
}

export function scoreCategoryMatch(
  category: Category,
  rawQuery: string,
): number {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 0;

  const en = normalizeSearchText(category.name.en);
  const hi = normalizeSearchText(category.name.hi);
  const subNames = (category.subcategories ?? []).flatMap((s) => [
    normalizeSearchText(s.name.en),
    normalizeSearchText(s.name.hi),
  ]);

  if (en === q || (hi && hi === q)) return 400;
  if (en.startsWith(q) || (hi && hi.startsWith(q))) return 300;
  if (subNames.some((s) => s === q || s.startsWith(q))) return 220;

  const tokens = tokenizeSearchText(q);
  const combined = `${en} ${hi} ${subNames.join(" ")}`;
  if (tokens.length > 0 && tokens.every((t) => combined.includes(t))) {
    return 180;
  }

  const words = tokenizeSearchText(combined);
  if (
    tokens.length > 0 &&
    tokens.every(
      (t) => words.some((w) => w.includes(t)) || hasFuzzyTokenMatch(t, words),
    )
  ) {
    return 60;
  }

  return 0;
}

export function scoreBrandMatch(brand: Brand, rawQuery: string): number {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 0;
  const name = normalizeSearchText(brand.name);
  if (name === q) return 400;
  if (name.startsWith(q)) return 300;
  const tokens = tokenizeSearchText(q);
  if (tokens.length > 0 && tokens.every((t) => name.includes(t))) {
    return 200;
  }
  const words = tokenizeSearchText(name);
  if (
    tokens.length > 0 &&
    tokens.every(
      (t) => words.some((w) => w.includes(t)) || hasFuzzyTokenMatch(t, words),
    )
  ) {
    return 60;
  }
  return 0;
}

export function buildSearchSuggestions(params: {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  rawQuery: string;
  locale: CatalogLocale;
  productLimit?: number;
  categoryLimit?: number;
  brandLimit?: number;
}): {
  query: string;
  products: Product[];
  categories: Category[];
  brands: Brand[];
} {
  const cleanQuery = normalizeSearchText(params.rawQuery);
  if (!cleanQuery) {
    return { query: "", products: [], categories: [], brands: [] };
  }

  const categoriesBySlug: Record<string, Category> = {};
  const subcategoriesBySlug: Record<string, Subcategory> = {};
  for (const c of params.categories) {
    categoriesBySlug[c.slug] = c;
    for (const sub of c.subcategories ?? []) {
      subcategoriesBySlug[sub.slug] = sub;
    }
  }

  const scoredProducts = params.products
    .map((p, index) => ({
      product: p,
      index,
      score: scoreProductMatch(p, cleanQuery, {
        categoriesBySlug,
        subcategoriesBySlug,
      }),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aInStock = a.product.variants.some((v) => v.availability.inStock);
      const bInStock = b.product.variants.some((v) => v.availability.inStock);
      if (aInStock !== bInStock) return aInStock ? -1 : 1;
      const aName = getLocalizedText(a.product.name, params.locale);
      const bName = getLocalizedText(b.product.name, params.locale);
      return aName.localeCompare(bName) || a.index - b.index;
    })
    .slice(0, params.productLimit ?? 5)
    .map((e) => e.product);

  const scoredCategories = params.categories
    .map((c) => ({ category: c, score: scoreCategoryMatch(c, cleanQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.category.order - b.category.order)
    .slice(0, params.categoryLimit ?? 3)
    .map((e) => e.category);

  const scoredBrands = params.brands
    .map((b) => ({ brand: b, score: scoreBrandMatch(b, cleanQuery) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) => b.score - a.score || a.brand.name.localeCompare(b.brand.name),
    )
    .slice(0, params.brandLimit ?? 2)
    .map((e) => e.brand);

  return {
    query: cleanQuery,
    products: scoredProducts,
    categories: scoredCategories,
    brands: scoredBrands,
  };
}
