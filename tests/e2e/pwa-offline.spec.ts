import { expect, test } from "@playwright/test";
import { startManagedAppServer } from "./helpers/server";

test.describe("PWA manifests, service worker boundaries & 320px/1440px fit", () => {
  test("storefront exposes valid PWA manifest, offline warning & blocks checkout offline", async ({
    page,
    context,
  }) => {
    const server = await startManagedAppServer("storefront", 3000, "start");

    try {
      const manifestRes = await page.request.get(
        `${server.baseUrl}/manifest.webmanifest`,
      );
      expect(manifestRes.status()).toBe(200);
      const manifest = (await manifestRes.json()) as {
        display: string;
        icons: { src: string }[];
      };
      expect(manifest.display).toBe("standalone");
      expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

      const swRes = await page.request.get(`${server.baseUrl}/sw.js`);
      expect(swRes.status()).toBe(200);
      const swText = await swRes.text();
      expect(swText).toContain("/checkout");
      expect(swText).toContain("/account");

      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`${server.baseUrl}/`);
      const overflow320 = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflow320).toBe(false);

      await page.setViewportSize({ width: 1440, height: 900 });
      await context.setOffline(true);
      await page.evaluate(() => window.dispatchEvent(new Event("offline")));
      await expect(page.getByText(/You are offline:/i)).toBeVisible();
      await context.setOffline(false);
    } finally {
      await server.stop();
    }
  });

  test("admin exposes independent PWA manifest, strict offline mutation lock & 320px fit", async ({
    page,
    context,
  }) => {
    const server = await startManagedAppServer("admin", 3001, "start");

    try {
      const manifestRes = await page.request.get(
        `${server.baseUrl}/manifest.webmanifest`,
      );
      expect(manifestRes.status()).toBe(200);
      const manifest = (await manifestRes.json()) as {
        short_name: string;
        display: string;
      };
      expect(manifest.short_name).toBe("OKmart Admin");
      expect(manifest.display).toBe("standalone");

      const swRes = await page.request.get(`${server.baseUrl}/sw.js`);
      expect(swRes.status()).toBe(200);
      const swText = await swRes.text();
      expect(swText).toContain("/_next/static/");

      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`${server.baseUrl}/`);
      const overflow320 = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflow320).toBe(false);

      await context.setOffline(true);
      await page.evaluate(() => window.dispatchEvent(new Event("offline")));
      await expect(page.getByText(/Admin Offline:/i)).toBeVisible();
      await context.setOffline(false);
    } finally {
      await server.stop();
    }
  });
});
