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

test.describe("Storefront shell, navigation, deferred B2.6 UI, and accessibility", () => {
  test.beforeAll(async () => {
    server = await startManagedAppServer("storefront", PORT, "dev");
  });

  test.afterAll(async () => {
    await server?.stop();
  });

  test("homepage loads inside shell, supports light/dark/system themes, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(`${server.baseUrl}/`);

    await expect(
      page.getByText("OKmart Now", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Customer Storefront", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Grocery commerce platform" }),
    ).toBeVisible();
    await expect(page.getByText("Development foundation ready")).toBeVisible();

    // System preference (emulated dark) resolves to dark mode initially.
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-home-dark");

    // Switch to Light mode via visible desktop header toggle and verify persistence.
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

  test("desktop shell navigation, search, location selector, cart drawer, and language toggle work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

    // Active nav highlighting on Home, then navigate to Categories.
    const desktopNav = page.getByRole("navigation", {
      name: "Primary categories",
    });
    await expect(
      desktopNav.getByRole("link", { name: "Home" }),
    ).toHaveAttribute("aria-current", "page");
    await desktopNav.getByRole("link", { name: "Categories" }).click();
    await expect(page).toHaveURL(/\/categories$/);
    await expect(
      desktopNav.getByRole("link", { name: "Categories" }),
    ).toHaveAttribute("aria-current", "page");
    await runAxeCheck(page, "storefront-categories-light");

    // Empty search handling stays on page with accessible hint.
    const searchInput = page.getByRole("searchbox", {
      name: /Search groceries/i,
    });
    await searchInput.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/categories$/);
    await expect(page.getByText("Enter a keyword to search.")).toBeVisible();

    // Valid search navigates to /search?q=... and clear button clears input.
    await searchInput.fill("basmati rice");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=basmati%20rice$/);
    await expect(page.getByText(/basmati rice/)).toBeVisible();

    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(searchInput).toHaveValue("");

    // Location selector: reject invalid pincode, apply valid pincode as Unverified, clear.
    await page.getByRole("button", { name: /Deliver to/i }).click();
    const locDialog = page.getByRole("dialog", { name: "Delivery Location" });
    await expect(locDialog).toBeVisible();

    await locDialog.getByLabel("6-digit Pincode").fill("012345");
    await locDialog.getByRole("button", { name: "Apply" }).click();
    await expect(locDialog.getByRole("alert")).toContainText(
      "Enter a valid 6-digit pincode",
    );

    await locDialog.getByLabel("6-digit Pincode").fill("400001");
    await locDialog.getByRole("button", { name: "Apply" }).click();
    await expect(locDialog).toBeHidden();
    await expect(
      page.getByRole("button", { name: /Pincode 400001.*Unverified/i }),
    ).toBeVisible();

    await page.getByRole("button", { name: /Pincode 400001/i }).click();
    await expect(locDialog.getByText("Unverified").first()).toBeVisible();
    await locDialog.getByRole("button", { name: "Clear location" }).click();
    await locDialog.getByRole("button", { name: "Done" }).click();
    await expect(locDialog).toBeHidden();

    // Empty cart drawer opens and closes via Continue shopping.
    await page.getByRole("button", { name: /Open cart drawer/i }).click();
    const cartDialog = page.getByRole("dialog", { name: "Your Cart" });
    await expect(cartDialog).toBeVisible();
    await expect(cartDialog.getByText("Your cart is empty")).toBeVisible();
    await cartDialog.getByRole("button", { name: "Continue shopping" }).click();
    await expect(cartDialog).toBeHidden();

    // Language toggle switches EN -> HI navigation labels cleanly.
    await page
      .getByRole("button", { name: "Switch language to Hindi" })
      .click();
    await expect(desktopNav.getByRole("link", { name: "होम" })).toBeVisible();
    await page.getByRole("button", { name: "भाषा अंग्रेज़ी में बदलें" }).click();
    await expect(desktopNav.getByRole("link", { name: "Home" })).toBeVisible();

    // Dismissal of announcement bar works cleanly.
    await page.getByRole("button", { name: "Dismiss announcement" }).click();
    await expect(
      page.getByRole("region", { name: "Store announcement" }),
    ).toBeHidden();

    expect(errors).toEqual([]);
  });

  test("mobile shell renders cleanly without horizontal overflow across 320px-390px viewports", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    for (const width of [320, 360, 375, 390]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(`${server.baseUrl}/`);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(
        false,
      );

      const bottomNav = page.getByRole("navigation", {
        name: "Mobile bottom navigation",
      });
      await expect(bottomNav).toBeVisible();

      // Verify all 4 bottom nav targets meet >= 44px touch target height.
      const linkHeights = await bottomNav
        .locator("a")
        .evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().height),
        );
      for (const h of linkHeights) {
        expect(h).toBeGreaterThanOrEqual(44);
      }
    }

    // Navigate via mobile bottom nav to /cart and verify footer isn't covered.
    const bottomNav = page.getByRole("navigation", {
      name: "Mobile bottom navigation",
    });
    await bottomNav.getByRole("link", { name: /Cart/i }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(
      bottomNav.getByRole("link", { name: /Cart/i }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      page.getByRole("heading", { name: "Your Cart", exact: true }),
    ).toBeVisible();
    await runAxeCheck(page, "storefront-mobile-cart-light");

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

    // Theme switching & reload persistence (scoped inside theme mode group)
    const themeGroup = page.getByRole("group", { name: "Theme mode" });
    await themeGroup.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-preview-dark");

    await themeGroup.getByRole("button", { name: "Light" }).click();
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

    // Dialog open & Escape key close + keyboard focus restoration
    const dialogTrigger = page.getByRole("button", { name: "Open Dialog" });
    const sheetTrigger = page.getByRole("button", { name: "Open Sheet" });
    await dialogTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(dialogTrigger).toBeFocused();

    // Tab navigation moves focus cleanly to the next control
    await page.keyboard.press("Tab");
    await expect(sheetTrigger).toBeFocused();

    // Sheet open & close
    await sheetTrigger.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(sheet).toBeHidden();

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
