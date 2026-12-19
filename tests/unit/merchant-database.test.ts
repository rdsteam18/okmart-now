import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
it("migrates twice, restricts the public role and audits writes in PostgreSQL", async () => {
  const db = new PGlite();
  try {
    const ddl = readFileSync(
      "packages/db/migrations/0001_operations.sql",
      "utf8",
    );
    await db.exec(ddl);
    await db.exec(ddl);
    await db.exec("SET ROLE okmart_ops");
    await db.exec(
      `UPDATE merchant_operations SET revision=1, flags='{"pos":true}',pos='{"connected":true,"publish":true,"items":[{"name":"Sample","pricePaise":1750,"stock":3}]}',actor='test',event='pos' WHERE id=1`,
    );
    await expect(
      db.exec("UPDATE merchant_operations SET revision=1 WHERE id=1"),
    ).rejects.toThrow();
    await db.exec("RESET ROLE; SET ROLE okmart_public");
    expect(
      (await db.query("SELECT flags FROM merchant_operations")).rows,
    ).toHaveLength(1);
    expect(
      (await db.query("SELECT name,price,available FROM okmart_feed")).rows,
    ).toEqual([{ name: "Sample", price: 1750, available: true }]);
    await expect(
      db.exec("SELECT dispatch FROM merchant_operations"),
    ).rejects.toThrow();
    await expect(
      db.exec("UPDATE merchant_operations SET flags='{}'"),
    ).rejects.toThrow();
    await db.exec("RESET ROLE");
    expect(
      (await db.query("SELECT revision FROM merchant_audit")).rows,
    ).toEqual([{ revision: 1 }]);
  } finally {
    await db.close();
  }
}, 60000);
