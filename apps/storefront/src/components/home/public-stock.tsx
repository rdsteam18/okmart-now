"use client";
import { useEffect, useState } from "react";
import { Button, Input } from "@okmart/ui";
import { formatInrFromPaise } from "@okmart/domain";
import { useStorefrontStore } from "@/lib/state/storefront-store";
type Page = {
  items: { name: string; price: number; available: boolean }[];
  more: boolean;
};
export function PublicStock({ compact = false }: { compact?: boolean }) {
  const hi = useStorefrontStore((s) => s.language) === "hi";
  const [query, search] = useState(""),
    [page, go] = useState(0),
    [data, set] = useState<Page>(),
    [failed, error] = useState(false);
  useEffect(() => {
    const cancel = new AbortController();
    const load = async () => {
      try {
        const r = await fetch(
          "/api/v1/stock?" +
            new URLSearchParams({ q: query, page: String(page) }),
          { cache: "no-store", signal: cancel.signal },
        );
        if (!r.ok) throw Error();
        const result = await r.json();
        if (!cancel.signal.aborted) {
          set(result);
          error(false);
        }
      } catch {
        if (!cancel.signal.aborted) error(true);
      }
    };
    const timer = setTimeout(load, 240),
      poll = setInterval(() => {
        if (!document.hidden) void load();
      }, 60000);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      cancel.abort();
    };
  }, [query, page]);
  if (compact && !query && !page && !data?.items.length) return null;
  return (
    <section className="max-w-7xl mx-auto my-5 space-y-4 px-3 sm:px-6">
      <h2 className="text-xl font-bold">
        {hi ? "स्टोर में उपलब्ध सामान" : "Store availability"}
      </h2>
      <Input
        className="max-w-md"
        aria-label="Search store stock"
        placeholder={hi ? "सामान खोजें" : "Search store stock"}
        maxLength={100}
        value={query}
        onChange={(e) => {
          go(0);
          search(e.target.value);
        }}
      />
      {failed ? (
        <p role="alert">
          {hi ? "अभी उपलब्धता जाँच नहीं पाए" : "Unable to check availability"}
        </p>
      ) : !data ? (
        <p>…</p>
      ) : !data.items.length ? (
        <p>{hi ? "कोई सामान नहीं मिला" : "No items found"}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {data.items.map((row, i) => (
            <article
              key={i}
              className="rounded-xl border p-3 bg-[var(--okmart-surface)] space-y-2 break-words"
            >
              <h3 className="font-medium">{row.name}</h3>
              <p className="font-bold">{formatInrFromPaise(row.price)}</p>
              <span className="text-xs">
                {row.available
                  ? hi
                    ? "उपलब्ध"
                    : "In stock"
                  : hi
                    ? "स्टॉक खत्म"
                    : "Out of stock"}
              </span>
            </article>
          ))}
        </div>
      )}
      <div className="flex gap-3">
        {page > 0 && (
          <Button variant="outline" onClick={() => go(page - 1)}>
            {hi ? "पिछला" : "Previous"}
          </Button>
        )}
        {data?.more && (
          <Button onClick={() => go(page + 1)}>{hi ? "अगला" : "Next"}</Button>
        )}
      </div>
    </section>
  );
}
