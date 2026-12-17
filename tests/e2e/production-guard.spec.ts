import { expect, test } from "@playwright/test";
import { startManagedAppServer } from "./helpers/server";

test.describe("Production preview route protection", () => {
  test("storefront production build hides /dev-preview", async ({ page }) => {
    const server = await startManagedAppServer("storefront", 3000, "start");
    try {
      const home = await page.goto(`${server.baseUrl}/`);
      expect(home?.status()).toBe(200);
      await expect(page.getByText("Open Component Preview (Dev)")).toHaveCount(
        0,
      );

      const preview = await page.goto(`${server.baseUrl}/dev-preview`);
      expect(preview?.status()).toBe(404);
      await expect(page.getByText("Color Tokens")).toHaveCount(0);
    } finally {
      await server.stop();
    }
  });

  test("admin production build hides /dev-preview", async ({ page }) => {
    const server = await startManagedAppServer("admin", 3001, "start");
    try {
      const home = await page.goto(`${server.baseUrl}/`);
      expect(home?.status()).toBe(200);
      await expect(page.getByText("Open Component Preview (Dev)")).toHaveCount(
        0,
      );

      const preview = await page.goto(`${server.baseUrl}/dev-preview`);
      expect(preview?.status()).toBe(404);
      await expect(page.getByText("Color Tokens")).toHaveCount(0);
    } finally {
      await server.stop();
    }
  });
});
