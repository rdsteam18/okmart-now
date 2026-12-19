import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { startManagedAppServer } from "./helpers/server";
import { runAxeCheck } from "./helpers/assertions";

test("merchant flags, file sync, consent-based delivery and shopper layout", async ({
  page,
  context,
}) => {
  test.setTimeout(300000);
  const env = { OKMART_TEST_SCOPE: randomUUID() };
  const admin = await startManagedAppServer("admin", 3001, "dev", env);
  try {
    await page.goto(admin.baseUrl + "/operations");
    async function toggle(label: string) {
      const item = page.getByRole("switch", {
        name: "Toggle " + label,
        exact: true,
      });
      const was = await item.isChecked();
      await item.click();
      await page.getByRole("button", { name: "Confirm Change" }).click();
      await expect(item).toHaveAttribute("aria-checked", String(!was));
      await expect(item).toBeEnabled();
    }
    await expect(
      page.getByRole("switch", { name: /Toggle Authentication/ }),
    ).toBeDisabled({ timeout: 40000 });
    await toggle("Wishlist");
    await toggle("Offers & daily deals");
    await toggle("Delivery partners");
    await toggle("Live map tracking");
    await toggle("External POS sync");
    await runAxeCheck(page, "features");
    await page.getByRole("button", { name: "POS setup" }).click();
    await page.getByLabel("Stock file").setInputFiles({
      name: "stock.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(
        "SKU,Name,Stock,Price,Barcode\nOKM-001-V1,Seasonal tomatoes,43,44.10,890100000101",
      ),
    });
    await page.getByRole("button", { name: "Validate and preview" }).click();
    await page.getByRole("checkbox", { name: /Publish all/ }).check();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Confirm stock sync" }).click();
    await expect(page.getByText(/Last sync/)).toBeVisible();
    await page.getByRole("button", { name: "Delivery", exact: true }).click();
    await page.getByLabel("Partner display name").fill("Test partner");
    await page.getByRole("button", { name: "Add partner" }).click();
    await page
      .getByLabel("Choose partner")
      .selectOption({ label: "Test partner" });
    await page.getByLabel("Order reference").fill("TEST-101");
    await page.getByRole("button", { name: "Assign delivery" }).click();
    const rider = await page
      .getByRole("link", { name: "Open rider view" })
      .getAttribute("href");
    const viewer = await page
      .getByRole("link", { name: "Open customer view" })
      .getAttribute("href");
    expect(rider).not.toBe(viewer);
    await context.grantPermissions(["geolocation"], { origin: admin.baseUrl });
    await context.setGeolocation({
      latitude: 23.02,
      longitude: 72.57,
      accuracy: 10,
    });
    await page.goto(rider!);
    await page
      .getByRole("button", { name: "Accept delivery" })
      .click({ timeout: 45000 });
    await page.getByRole("button", { name: "Start delivery" }).click();
    await page.getByRole("button", { name: "Share my location" }).click();
    await expect(page.getByText(/GPS accuracy/)).toBeVisible();
    const watch = await page.request.post(admin.baseUrl + "/api/v1/delivery", {
      headers: { origin: admin.baseUrl },
      data: { action: "watch", token: new URL(viewer!).hash.slice(1) },
    });
    expect((await watch.json()).fix?.lat).toBe(23.02);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Mark delivered" }).click();
    await expect(
      page.getByRole("heading", { name: "Delivered" }),
    ).toBeVisible();
    await page.goto(viewer!);
    await expect(
      page.getByRole("heading", { name: "Delivered" }),
    ).toBeVisible();
    await expect(page.getByText(/GPS accuracy/)).toHaveCount(0);
  } finally {
    await admin.stop();
  }
  const shop = await startManagedAppServer("storefront", 3000, "dev", env);
  try {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(shop.baseUrl);
    await expect(page.getByText("Seasonal tomatoes")).toBeVisible({
      timeout: 35000,
    });
    await expect(
      page.getByRole("heading", { name: "Daily Deals" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /Add to wishlist/i }),
    ).toHaveCount(0);
    await page.goto(shop.baseUrl + "/account/wishlist");
    await expect(
      page.getByRole("heading", { name: "Currently unavailable" }),
    ).toBeVisible({ timeout: 35000 });
  } finally {
    await shop.stop();
  }
});
