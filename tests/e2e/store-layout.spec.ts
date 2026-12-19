import { test, expect } from "@playwright/test";
import { startManagedAppServer } from "./helpers/server";
test("storefront shopping layout fits small phones and wide screens", async ({
  page,
}, info) => {
  test.setTimeout(160000);
  const app = await startManagedAppServer("storefront", 3014, "dev");
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(app.baseUrl);
    await page.getByRole("button", { name: "Pause banner autoplay" }).click();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [390, 320, 1440]) {
      await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
      await expect(
        page.getByRole("heading", { name: "Shop by Category" }),
      ).toBeVisible();
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        )
        .toBe(true);
      if (width !== 320)
        await page.screenshot({
          path: info.outputPath("shop-" + width + ".png"),
          animations: "disabled",
        });
    }
  } finally {
    await app.stop();
  }
});
