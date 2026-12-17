import { expect, test } from "@playwright/test";
import {
  attachConsoleAndErrorWatchers,
  runAxeCheck,
} from "./helpers/assertions";
import { startManagedAppServer, type ManagedServer } from "./helpers/server";

const PORT = 3001;
const STORAGE_KEY = "okmart-admin-theme";
const OTHER_APP_KEY = "okmart-storefront-theme";

let server: ManagedServer;

test.describe("Admin foundation, deferred B2.6 UI, and accessibility", () => {
  test.beforeAll(async () => {
    server = await startManagedAppServer("admin", PORT, "dev");
  });

  test.afterAll(async () => {
    await server?.stop();
  });

  test("homepage loads, supports independent theme persistence, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.goto(`${server.baseUrl}/`);

    await expect(page.getByText("OKmart Now")).toBeVisible();
    await expect(page.getByText("Admin Panel")).toBeVisible();
    await expect(page.getByText("Store management platform")).toBeVisible();
    await expect(page.getByText("Development foundation ready")).toBeVisible();

    // Pre-seed storefront key to confirm admin ignores it and keeps independent state.
    await page.evaluate((otherKey) => {
      window.localStorage.setItem(otherKey, "dark");
    }, OTHER_APP_KEY);
    await page.reload();

    // Admin remains on system -> light under default colorScheme.
    await expect(page.locator("html")).toHaveClass(/light/);
    await runAxeCheck(page, "admin-home-light");

    await page.getByRole("button", { name: /Switch theme mode/i }).click(); // system -> light
    await page.getByRole("button", { name: /Switch theme mode/i }).click(); // light -> dark
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(
      await page.evaluate((k) => window.localStorage.getItem(k), STORAGE_KEY),
    ).toBe("dark");
    await runAxeCheck(page, "admin-home-dark");

    expect(errors).toEqual([]);
  });

  test("admin dev-preview renders shared UI, tabs, mobile layout, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.goto(`${server.baseUrl}/dev-preview`);

    await expect(page.getByText("Color Tokens")).toBeVisible();
    await page.getByRole("tab", { name: "Accordion" }).click();
    await page.getByRole("button", { name: "Theme persistence scope" }).click();
    await expect(page.getByText(/separate localStorage keys/i)).toBeVisible();

    await page.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "admin-preview-dark");

    await page.getByRole("button", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveClass(/light/);
    await runAxeCheck(page, "admin-preview-light");

    await page.setViewportSize({ width: 375, height: 812 });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
