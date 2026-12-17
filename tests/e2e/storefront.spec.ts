import { expect, test } from "@playwright/test";
import {
  attachConsoleAndErrorWatchers,
  runAxeCheck,
} from "./helpers/assertions";
import { startManagedAppServer, type ManagedServer } from "./helpers/server";

const PORT = 3000;
const STORAGE_KEY = "okmart-storefront-theme";
const OTHER_APP_KEY = "okmart-admin-theme";

let server: ManagedServer;

test.describe("Storefront foundation, deferred B2.6 UI, and accessibility", () => {
  test.beforeAll(async () => {
    server = await startManagedAppServer("storefront", PORT, "dev");
  });

  test.afterAll(async () => {
    await server?.stop();
  });

  test("homepage loads, supports light/dark/system themes, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(`${server.baseUrl}/`);

    await expect(page.getByText("OKmart Now")).toBeVisible();
    await expect(page.getByText("Customer Storefront")).toBeVisible();
    await expect(page.getByText("Grocery commerce platform")).toBeVisible();
    await expect(page.getByText("Development foundation ready")).toBeVisible();

    // System preference (emulated dark) resolves to dark mode initially.
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-home-dark");

    // Switch to Light mode and verify persistence + independence.
    const toggleBtn = page.getByRole("button", { name: /Switch theme mode/i });
    await toggleBtn.click(); // system -> light
    await expect(page.locator("html")).toHaveClass(/light/);
    expect(
      await page.evaluate((k) => window.localStorage.getItem(k), STORAGE_KEY),
    ).toBe("light");
    expect(
      await page.evaluate((k) => window.localStorage.getItem(k), OTHER_APP_KEY),
    ).toBeNull();

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/light/);
    await runAxeCheck(page, "storefront-home-light");

    expect(errors).toEqual([]);
  });

  test("dev-preview renders shared UI, handles interactions/keyboard/mobile, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.goto(`${server.baseUrl}/dev-preview`);

    await expect(
      page.getByRole("heading", { name: "Color Tokens" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Typography" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Buttons & Actions" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Form Controls" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Overlays & Menus" }),
    ).toBeVisible();

    // Theme switching & reload persistence
    await page.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-preview-dark");

    await page.getByRole("button", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveClass(/light/);
    await runAxeCheck(page, "storefront-preview-light");

    // Form controls
    const input = page.getByLabel("Store Label Input");
    await input.fill("OKmart Fresh");
    await expect(input).toHaveValue("OKmart Fresh");

    const checkbox = page.getByRole("checkbox", {
      name: "Accessible checkbox",
    });
    await checkbox.click();
    await expect(checkbox).toHaveAttribute("aria-checked", "false");

    const switchControl = page.getByRole("switch", {
      name: "Accessible switch",
    });
    await switchControl.click();
    await expect(switchControl).toHaveAttribute("aria-checked", "false");

    // Dialog open & Escape key close + keyboard focus return
    const dialogTrigger = page.getByRole("button", { name: "Open Dialog" });
    await dialogTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Sheet open & close
    await page.getByRole("button", { name: "Open Sheet" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(sheet).toBeHidden();

    // Tab navigation moves focus visibly
    await dialogTrigger.focus();
    await page.keyboard.press("Tab");
    const activeText = await page.evaluate(
      () => document.activeElement?.textContent ?? "",
    );
    expect(activeText).toContain("Open Sheet");

    // Toast feedback
    await page.getByRole("button", { name: "Show Toast" }).click();
    await expect(
      page.getByText("Preview notification", { exact: true }),
    ).toBeVisible();

    // Mobile layout check (375px)
    await page.setViewportSize({ width: 375, height: 812 });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
