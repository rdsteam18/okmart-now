import { expect, test } from "@playwright/test";
import {
  attachConsoleAndErrorWatchers,
  runAxeCheck,
} from "./helpers/assertions";
import { startManagedAppServer } from "./helpers/server";

const THEME_KEY = "okmart-admin-theme";
const OTHER_APP_KEY = "okmart-storefront-theme";

test.describe("admin shell, dashboard & independent theme", () => {
  test("renders dashboard widgets, role visibility, notifications, i18n, mobile drawer & independent theme", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    const server = await startManagedAppServer("admin", 3001, "dev");

    try {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${server.baseUrl}/`);

      await expect(page.getByText("OKmart Now").first()).toBeVisible();
      await expect(page.getByText("Admin Panel").first()).toBeVisible();
      await expect(page.getByText("₹18,450")).toBeVisible();
      await expect(page.getByText("Sales Trend (Synthetic)")).toBeVisible();
      await expect(page.getByText("Recent Orders")).toBeVisible();

      // Pre-seed storefront key to confirm admin ignores it and keeps independent state.
      await page.evaluate((otherKey) => {
        window.localStorage.setItem(otherKey, "dark");
      }, OTHER_APP_KEY);
      await page.reload();

      // Admin remains on system -> light under default colorScheme.
      await expect(page.locator("html")).toHaveClass(/light/);
      await runAxeCheck(page, "admin-dashboard-light");

      // Date range switching changes KPI metrics.
      await page.getByRole("button", { name: "Last 7 Days" }).click();
      await expect(page.getByText("₹1,24,900")).toBeVisible();

      // Widget customization dialog toggles widget visibility.
      await page.getByRole("button", { name: "Customize widgets" }).click();
      const revenueToggle = page.getByRole("checkbox", {
        name: "Revenue (Demo)",
      });
      await revenueToggle.click();
      await page.keyboard.press("Escape");
      await expect(page.getByText("₹1,24,900")).toHaveCount(0);

      // Role view switch hides Staff & Permissions for Order Packer.
      await expect(
        page.getByRole("link", { name: "Staff & Permissions" }).first(),
      ).toBeVisible();
      await page.getByRole("button", { name: /Role \(Preview\)/i }).click();
      await page.getByRole("menuitem", { name: /Order Packer/i }).click();
      await expect(
        page.getByRole("link", { name: "Staff & Permissions" }),
      ).toHaveCount(0);

      // Switch back to Owner role for remaining navigation checks.
      await page.getByRole("button", { name: /Role \(Preview\)/i }).click();
      await page.getByRole("menuitem", { name: /^Owner/i }).click();

      // Notification center opens cleanly and marks notifications read.
      await page.getByRole("button", { name: /Notification Center/i }).click();
      await expect(page.getByText("Mark all read")).toBeVisible();
      await page.getByRole("button", { name: "Mark all read" }).click();
      await page.keyboard.press("Escape");

      // English -> Hindi switch persists on reload.
      await page
        .getByRole("button", { name: "Switch admin language to Hindi" })
        .click();
      await expect(page.getByText("विजेट अनुकूलित करें")).toBeVisible();
      await page.reload();
      await expect(page.getByText("विजेट अनुकूलित करें")).toBeVisible();

      // Independent Admin dark theme toggle & persistence.
      await page.getByRole("button", { name: /Switch theme mode/i }).click(); // system -> light
      await page.getByRole("button", { name: /Switch theme mode/i }).click(); // light -> dark
      await expect(page.locator("html")).toHaveClass(/dark/);

      const stored = await page.evaluate(
        (key) => window.localStorage.getItem(key),
        THEME_KEY,
      );
      expect(stored).toBe("dark");

      await page.reload();
      await expect(page.locator("html")).toHaveClass(/dark/);
      await runAxeCheck(page, "admin-dashboard-dark");

      // Mobile viewport layout & drawer + zero horizontal overflow.
      await page.setViewportSize({ width: 375, height: 812 });
      const overflowX = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(overflowX).toBe(false);

      await page.getByRole("button", { name: "नेविगेशन मेनू खोलें" }).click();
      await expect(
        page.getByRole("dialog").getByRole("link", { name: "ऑर्डर" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");

      // Separate Admin Sign-In page loads cleanly.
      await page.goto(`${server.baseUrl}/login`);
      await expect(page.locator("#admin-email")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await server.stop();
    }
  });

  test("dev preview stays accessible in dev mode and passes axe", async ({
    page,
  }) => {
    const server = await startManagedAppServer("admin", 3001, "dev");

    try {
      await page.goto(`${server.baseUrl}/dev-preview`);
      await expect(
        page.getByRole("heading", { name: /OKmart Now Admin/i }),
      ).toBeVisible();
      await runAxeCheck(page, "admin-dev-preview");
    } finally {
      await server.stop();
    }
  });
});
