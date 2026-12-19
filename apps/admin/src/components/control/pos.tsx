"use client";
import { useState } from "react";
import { Button, Input } from "@okmart/ui";
import {
  type InventoryItem,
  type Mapping,
  fields,
  csvMatrix,
  suggestMapping,
  mappedRows,
  effectiveFlags,
  formatInrFromPaise,
} from "@okmart/domain";
import type { Props } from "./operations";

export async function readFileRows(file: File) {
  if (file.size > 1048576) throw Error("Choose a file up to 1 MB.");
  if (/\.csv$/i.test(file.name)) return csvMatrix(await file.text());
  if (!/\.xlsx$/i.test(file.name)) throw Error("Choose CSV or XLSX");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { unzipSync } = await import("fflate");
  let size = 0,
    count = 0;
  unzipSync(bytes, {
    filter: (entry) => {
      size += entry.originalSize;
      if (
        ++count > 300 ||
        size > 6000000 ||
        !Number.isFinite(size) ||
        entry.originalSize < 0
      )
        throw Error("Workbook too large");
      return false;
    },
  });
  const { readSheet } = await import("read-excel-file/browser");
  const sheet = await readSheet(file, 1);
  return sheet.map((row) => Array.from(row, (x) => String(x ?? "").trim()));
}
function Rows({ items }: { items: InventoryItem[] }) {
  return (
    <div className="overflow-auto">
      <table className="min-w-full text-left text-xs">
        <thead>
          <tr>
            {["SKU", "Item", "Barcode", "Price", "Stock"].map((x) => (
              <th className="p-2" key={x}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.sku} className="border-t">
              <td className="p-2">{i.sku}</td>
              <td>{i.name}</td>
              <td>{i.barcode || "—"}</td>
              <td>{formatInrFromPaise(i.pricePaise)}</td>
              <td>{i.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pos({ data, save }: Props) {
  const [publish, setPublish] = useState(Boolean(data.pos.publish));
  const [source, rename] = useState(data.pos.source || "CSV"),
    [matrix, load] = useState<string[][]>([]),
    [map, set] = useState<Mapping>(),
    [preview, show] = useState<InventoryItem[]>([]),
    [error, report] = useState("");
  if (!effectiveFlags(data.flags).pos) return null;
  return (
    <div className="space-y-4">
      <h2 className="font-bold text-xl">Connect inventory</h2>
      {data.pos.connected && (
        <div className="rounded-lg border p-3 space-y-2">
          <h3 className="font-bold">
            {data.pos.source} · {data.total} items
          </h3>
          <p>
            External stock · Last sync{" "}
            {new Date(data.pos.updated).toLocaleString()} · Revision{" "}
            {data.version}
          </p>
          <Rows items={data.pos.items} />
          <Button
            variant="outline"
            onClick={() => {
              if (
                confirm(
                  "Return stock control to the store and keep the last imported snapshot?",
                )
              )
                void save({ action: "disconnect" });
            }}
          >
            Disconnect POS
          </Button>
        </div>
      )}
      <h3 className="font-semibold">1. Choose a source</h3>
      <p>
        Export a stock file from your billing software. Use one row per SKU and
        save barcodes as text. Stock must be in whole units.
      </p>
      <label className="block">
        Source name
        <Input
          required
          maxLength={55}
          value={source}
          onChange={(e) => rename(e.target.value)}
          disabled={data.pos.connected}
        />
      </label>
      <a
        className="underline font-semibold"
        href="data:text/csv;charset=utf-8,SKU%2CName%2CPrice%2CStock%2CBarcode%0A"
        download="okmart-stock.csv"
      >
        Download CSV template
      </a>
      <input
        aria-label="Stock file"
        className="block max-w-full border rounded-lg p-3"
        type="file"
        accept=".csv,.xlsx"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          load([]);
          show([]);
          report("");
          if (!file) return;
          try {
            const rows = await readFileRows(file);
            if (rows.length < 2 || rows.length > 20001 || rows[0].length > 60)
              throw Error("Check row count, headers and first sheet");
            load(rows);
            set(suggestMapping(rows[0]));
          } catch (e) {
            report(e instanceof Error ? e.message : "Check file");
          }
        }}
      />
      {data.canPull ? (
        <Button
          variant="outline"
          disabled={data.pos.connected && data.pos.source !== "GoFrugal"}
          onClick={async () => {
            const next = await save({ action: "pull" });
            if (next?.items) {
              load([]);
              rename("GoFrugal");
              show(next.items);
            }
          }}
        >
          Preview GoFrugal
        </Button>
      ) : (
        <p>
          GoFrugal direct sync needs a verified server address, outlet and API
          key. CSV and Excel work without credentials.
        </p>
      )}
      {matrix[0] && map && (
        <>
          <h3 className="font-semibold">2. Match the columns</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f} className="capitalize">
                {f}
                {f === "barcode" ? " (optional)" : f === "price" ? " (₹)" : ""}
                <select
                  value={map[f]}
                  onChange={(e) => {
                    set({ ...map, [f]: Number(e.target.value) });
                    show([]);
                  }}
                  className="w-full rounded-lg bg-background p-2 border"
                >
                  <option value={-1}>Choose column</option>
                  {matrix[0].map((h, i) => (
                    <option value={i} key={i}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={() => {
              try {
                report("");
                show(mappedRows(matrix, map));
              } catch (e) {
                show([]);
                report(e instanceof Error ? e.message : "Check rows");
              }
            }}
          >
            Validate and preview
          </Button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {preview.length > 0 && (
        <>
          <h3 className="font-semibold">
            3. Review {preview.length} items · first 10 shown
          </h3>
          <Rows items={preview.slice(0, 10)} />
          <label className="flex gap-2 items-center p-3 border rounded-lg">
            <input
              type="checkbox"
              checked={publish}
              onChange={(e) => setPublish(e.target.checked)}
            />
            Publish all names, prices and availability to the storefront
          </label>
          <p>
            Replaces the entire external stock snapshot. Confirm the outlet and
            all rows before continuing.
          </p>
          <Button
            disabled={!source.trim()}
            onClick={async () => {
              if (
                confirm(
                  "Use this snapshot as the external inventory source? Manual stock edits will be locked.",
                ) &&
                (await save({ action: "pos", items: preview, source, publish }))
              ) {
                load([]);
                show([]);
              }
            }}
          >
            Confirm stock sync
          </Button>
        </>
      )}
    </div>
  );
}
