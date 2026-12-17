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

      // Production demo catalog gate: /categories and suggestions stay empty without OKMART_ALLOW_DEMO_CATALOG
      await page.goto(`${server.baseUrl}/categories`);
      await expect(
        page.getByText("Storefront Ready for Merchant Configuration"),
      ).toBeVisible();
      await expect(page.getByText("Fresh Red Tomatoes")).toHaveCount(0);

      const sugRes = await page.request.get(
        `${server.baseUrl}/api/catalog/suggestions?q=milk`,
      );
      expect(sugRes.status()).toBe(200);
      const sugJson = (await sugRes.json()) as {
        isDemoMode: boolean;
        products: unknown[];
      };
      expect(sugJson.isDemoMode).toBe(false);
      expect(sugJson.products).toHaveLength(0);

      // Production demo gate on product detail route
      await page.goto(`${server.baseUrl}/product/aged-basmati-rice`);
      await expect(
        page.getByText("Storefront Ready for Merchant Configuration"),
      ).toBeVisible();
      await expect(page.getByText("Aged Long-Grain Basmati Rice")).toHaveCount(
        0,
      );

      // Production demo gate on checkout route
      await page.goto(`${server.baseUrl}/checkout`);
      await expect(
        page
          .getByText(
            "No active database catalog is connected in this environment yet.",
          )
          .first(),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Enable demo shopper session" }),
      ).toHaveCount(0);

      // Production demo gate on /login and /account routes
      await page.goto(`${server.baseUrl}/login`);
      await expect(
        page.getByText("Customer sign-in unavailable"),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: /synthetic demo shopper/i }),
      ).toHaveCount(0);

      await page.goto(`${server.baseUrl}/account`);
      await expect(
        page.getByText("Sign in to access your account"),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: /synthetic demo shopper/i }),
      ).toHaveCount(0);

      // Production demo gate on /account/orders and /account/khata
      await page.goto(`${server.baseUrl}/account/orders`);
      await expect(page.getByText("OKM-DEMO-1031")).toHaveCount(0);
      await page.goto(`${server.baseUrl}/account/khata`);
      await expect(page.getByText("Khata repayment preview")).toHaveCount(0);
    } finally {
      await server.stop();
    }
  });

  test("admin production build hides /dev-preview and demo metrics", async ({
    page,
  }) => {
    const server = await startManagedAppServer("admin", 3001, "start");
    try {
      const home = await page.goto(`${server.baseUrl}/`);
      expect(home?.status()).toBe(200);
      await expect(page.getByText("Open Component Preview (Dev)")).toHaveCount(
        0,
      );
      await expect(
        page.getByText("Admin Panel Ready for Merchant Configuration"),
      ).toBeVisible();
      await expect(page.getByText("₹18,450")).toHaveCount(0);

      await page.goto(`${server.baseUrl}/products`);
      await expect(
        page.getByText("Admin Panel Ready for Merchant Configuration"),
      ).toBeVisible();
      await expect(page.getByText("Fresh Red Tomatoes")).toHaveCount(0);

      await page.goto(`${server.baseUrl}/orders`);
      await expect(
        page.getByText("Admin Panel Ready for Merchant Configuration"),
      ).toBeVisible();
      await expect(page.getByText("OKM-DEMO-1042")).toHaveCount(0);

      await page.goto(`${server.baseUrl}/settings`);
      await expect(
        page.getByText("Admin Panel Ready for Merchant Configuration"),
      ).toBeVisible();

      await page.goto(`${server.baseUrl}/branding`);
      await expect(
        page.getByText("Admin Panel Ready for Merchant Configuration"),
      ).toBeVisible();

      await page.goto(`${server.baseUrl}/login`);
      await expect(
        page.getByRole("button", {
          name: /Preview Admin Dashboard \(Dev Fixture\)/i,
        }),
      ).toHaveCount(0);

      const preview = await page.goto(`${server.baseUrl}/dev-preview`);
      expect(preview?.status()).toBe(404);
      await expect(page.getByText("Color Tokens")).toHaveCount(0);
    } finally {
      await server.stop();
    }
  });
});
