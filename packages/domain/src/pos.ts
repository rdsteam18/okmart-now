import type { InventoryItem } from "./modules";
export const fields = ["sku", "name", "price", "stock", "barcode"] as const;
export type Mapping = Record<(typeof fields)[number], number>;
export function suggestMapping(headers: string[]): Mapping {
  const clean = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const aliases = {
    sku: [
      "sku",
      "itemcode",
      "itemid",
      "productid",
      "productcode",
      "code",
      "itemreferencecode",
    ],
    name: ["name", "itemname", "productname", "description", "product", "item"],
    price: [
      "price",
      "sellingprice",
      "saleprice",
      "rate",
      "sale",
      "salesrate",
      "sellingrate",
      "sellingpriceinr",
    ],
    stock: [
      "stock",
      "stockqty",
      "quantity",
      "qty",
      "available",
      "availableqty",
      "closingstock",
    ],
    barcode: ["barcode", "ean", "ean13", "upc"],
  };
  return Object.fromEntries(
    fields.map((k) => [k, clean.findIndex((x) => aliases[k].includes(x))]),
  ) as Mapping;
}
export function csvMatrix(text: string) {
  if (text.length > 1048576) throw Error("Limit 1 MB");
  const rows: string[][] = [];
  let row: string[] = [],
    value = "",
    quoted = false,
    closed = false;
  const first = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = ["\t", ";", ","].sort(
    (a, b) => first.split(b).length - first.split(a).length,
  )[0];
  const input = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n") + "\n";
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (input[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === sep || c === "\n") {
      row.push(value.trim());
      value = "";
      closed = false;
      if (row.length > 60) throw Error("Too many columns");
      if (c === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (c === '"' && !value && !closed) quoted = true;
    else if (closed || c === '"')
      throw Error("Check quotes in row " + (rows.length + 1));
    else value += c;
  }
  if (quoted) throw Error("Unclosed quote");
  return rows;
}
export function checkRows(rows: InventoryItem[]) {
  if (!rows.length || rows.length > 20000) throw Error("Choose 1–20,000 items");
  const sku = new Set<string>(),
    codes = new Set<string>();
  for (const [i, r] of rows.entries()) {
    const id = r.sku.trim().toUpperCase();
    if (
      !/^[A-Z0-9][A-Z0-9_./ -]{0,79}$/.test(id) ||
      !r.name.trim() ||
      r.name.length > 180 ||
      /^[=+@-]|\p{Cc}/u.test(r.name) ||
      (r.barcode && !/^[a-z0-9_.-]{1,45}$/i.test(r.barcode)) ||
      !Number.isSafeInteger(r.pricePaise) ||
      r.pricePaise <= 0 ||
      r.pricePaise > 1000000000 ||
      !Number.isSafeInteger(r.stock) ||
      r.stock < 0 ||
      r.stock > 100000000
    )
      throw Error(
        "Invalid item, barcode, price or whole-unit stock on row " + (i + 2),
      );
    if (sku.has(id) || (r.barcode && codes.has(r.barcode.toUpperCase())))
      throw Error("Duplicate SKU or barcode on row " + (i + 2));
    sku.add(id);
    if (r.barcode) codes.add(r.barcode.toUpperCase());
  }
  return rows;
}
export function mappedRows(matrix: string[][], map: Mapping) {
  const selected = fields.map((f) => map[f]).filter((i) => i >= 0);
  if (
    new Set(selected).size !== selected.length ||
    fields.slice(0, 4).some((f) => map[f] < 0)
  )
    throw Error("Choose a different column for each required field");
  return checkRows(
    matrix.slice(1).map((row, i) => {
      const price = (row[map.price] ?? "").replace(/^₹\s*/, "");
      if (
        row.length !== matrix[0].length ||
        !/^\d+(\.\d{1,2})?$/.test(price) ||
        !/^\d+$/.test(row[map.stock] ?? "")
      )
        throw Error("Check columns, price or stock in row " + (i + 2));
      return {
        sku: row[map.sku].trim(),
        name: row[map.name].trim(),
        pricePaise: Math.round(Number(price) * 100),
        stock: Number(row[map.stock]),
        barcode: row[map.barcode]?.trim() ?? "",
      };
    }),
  );
}
export function fromGoFrugal(data: unknown, outlet: string) {
  if (
    !data ||
    typeof data !== "object" ||
    !("items" in data) ||
    !Array.isArray(data.items) ||
    !outlet.trim()
  )
    throw Error("Check outlet and GoFrugal response");
  const result: InventoryItem[] = [];
  for (const item of data.items) {
    if (String(item.locationId) !== outlet) continue;
    if (!Array.isArray(item.stock) || !item.stock.length)
      throw Error("Missing stock");
    for (const record of item.stock) {
      if (!record.itemReferenceCode && item.stock.length > 1)
        throw Error("Map each variant to a unique reference code");
      if (
        typeof record.salePrice !== "number" ||
        typeof record.stock !== "number" ||
        !item.itemId ||
        typeof item.itemName !== "string"
      )
        throw Error("Invalid source item");
      result.push({
        sku: String(record.itemReferenceCode || item.itemId),
        name: item.itemName,
        pricePaise: Math.round(record.salePrice * 100),
        stock: record.stock,
        barcode: "",
      });
    }
  }
  return checkRows(result);
}
