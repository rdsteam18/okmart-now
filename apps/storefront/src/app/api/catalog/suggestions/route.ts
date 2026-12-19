import { settings } from "@okmart/db/server";
import { NextResponse } from "next/server";
import { getCatalogSuggestionsData } from "@/lib/adapters/storefront-data-adapter";
import { MAX_SEARCH_QUERY_LENGTH } from "@/lib/catalog/search";
import type { StorefrontLocale } from "@/lib/i18n/dictionary";

export async function GET(request: Request) {
  if (!(await settings()).catalog)
    return NextResponse.json(
      { error: "Catalog unavailable" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  const { searchParams } = new URL(request.url);
  const rawQ = (searchParams.get("q") ?? "").slice(0, MAX_SEARCH_QUERY_LENGTH);
  const rawLang = searchParams.get("lang");
  const locale: StorefrontLocale = rawLang === "hi" ? "hi" : "en";

  const result = getCatalogSuggestionsData(rawQ, locale);
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
