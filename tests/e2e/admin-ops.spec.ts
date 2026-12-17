import { expect, test } from "@playwright/test";
import {
  attachConsoleAndErrorWatchers,
  runAxeCheck,
} from "./helpers/assertions";
import { startManagedAppServer, type ManagedServer } from "./helpers/server";

test.describe("B3.9 admin catalog, inventory, orders, payments & khata", () => {
  let server: ManagedServer;

  test.beforeAll(async () => {
    server = await startManagedAppServer("admin", 3001, "dev");
  });

  test.afterAll(async () => {
    await server.stop();
  });

  test("creates product and adjusts inventory with immutable ledger", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Products: search, 7-tab creation, save
    await page.goto(`${server.baseUrl}/products`);
    await expect(page.getByText("Fresh Red Tomatoes").first()).toBeVisible();
    await runAxeCheck(page, "admin-products");

    await page.getByRole("button", { name: /Add Product/i }).click();
    await page.locator("#prod-name-en").fill("Demo Turmeric Powder");
    await page.getByRole("tab", { name: "Pricing & Tax" }).click();
    await page.locator("#primary-mrp").fill("9000");
    await page.locator("#primary-selling").fill("8200");
    await page.getByRole("button", { name: "Save Product" }).click();
    await expect(page.getByText("Demo Turmeric Powder")).toBeVisible();

    // 2. Inventory: search SKU, confirm inward stock adjustment & verify ledger
    await page.goto(`${server.baseUrl}/inventory`);
    await expect(page.getByText("OKM-MLK-500").first()).toBeVisible();
    await page.getByRole("button", { name: "Adjust Stock" }).first().click();
    await page.locator("#inv-qty").fill("5");
    await page.locator("#inv-reason").fill("Evening restock verification");
    await page.getByRole("button", { name: "Review Adjustment" }).click();
    await page.getByRole("button", { name: "Confirm & Post Ledger" }).click();
    await page.getByRole("tab", { name: /Movement Ledger/i }).click();
    await expect(page.getByText("Evening restock verification")).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("transitions order, verifies manual UPI UTR, checks Khata & mobile fit", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 3. Orders: search, transition OKM-DEMO-1042 packing -> ready, Kanban toggle
    await page.goto(`${server.baseUrl}/orders`);
    await expect(page.getByText("OKM-DEMO-1042")).toBeVisible();
    await page.getByRole("button", { name: "Manage" }).first().click();
    await page.getByRole("button", { name: /Move to ready/i }).click();
    await expect(
      page.getByRole("dialog").getByText("ready", { exact: true }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();

    await page.getByRole("button", { name: "Kanban View" }).click();
    await expect(page.getByText("Packing & Ready")).toBeVisible();

    // 4. Payments: verify manual UPI UTR 418290341289 with confirmation
    await page.goto(`${server.baseUrl}/payments`);
    await expect(page.getByText("UTR Submitted (Unverified)")).toBeVisible();
    await runAxeCheck(page, "admin-payments");
    await page
      .getByRole("button", { name: /Verify UTR \(Demo\)/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Confirm Verified Payment/i })
      .click();
    await expect(page.getByText("UTR Submitted (Unverified)")).toHaveCount(0);

    // 5. Khata & mobile 375px zero overflow
    await page.goto(`${server.baseUrl}/khata`);
    await expect(page.getByText("₹2,500").first()).toBeVisible();
    await expect(page.getByText("₹500").first()).toBeVisible();
    await expect(page.getByText("₹2,000").first()).toBeVisible();

    await page.setViewportSize({ width: 375, height: 812 });
    const overflowX = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflowX).toBe(false);
    expect(errors).toEqual([]);
  });
});
