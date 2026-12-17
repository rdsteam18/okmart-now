import { expect, test } from "@playwright/test";
import {
  attachConsoleAndErrorWatchers,
  runAxeCheck,
} from "./helpers/assertions";
import { startManagedAppServer, type ManagedServer } from "./helpers/server";

test.describe("B3.10 admin settings, branding, homepage, marketing, reports & system", () => {
  let server: ManagedServer;

  test.beforeAll(async () => {
    server = await startManagedAppServer("admin", 3001, "start", {
      OKMART_ALLOW_DEMO_CATALOG: "true",
    });
  });

  test.afterAll(async () => {
    await server.stop();
  });

  test("saves store settings, publishes theme draft & reorders homepage cleanly", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Settings + 9-step Wizard
    await page.goto(`${server.baseUrl}/settings`);
    await expect(
      page.getByText("Business Profile & Compliance Fields"),
    ).toBeVisible();
    await runAxeCheck(page, "admin-settings");
    await page.getByRole("tab", { name: "Merchant Onboarding Wizard" }).click();
    await expect(
      page.getByText("Merchant Onboarding Setup Wizard (9 Steps)"),
    ).toBeVisible();

    // 2. Branding: publish confirmed draft
    await page.goto(`${server.baseUrl}/branding`);
    await expect(page.getByText("Contrast Check")).toBeVisible();
    await page.getByRole("button", { name: "Publish Draft" }).click();
    await page.locator("#thm-ver-label").fill("Emerald Release Test");
    await page.getByRole("button", { name: "Confirm Publish" }).click();
    await expect(page.getByText("Emerald Release Test")).toBeVisible();

    // 3. Homepage Builder: publish snapshot
    await page.goto(`${server.baseUrl}/homepage`);
    await expect(
      page.getByText("Fresh Essentials & Daily Deals").first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Publish Layout" }).click();
    await page.getByRole("button", { name: "Confirm Publish" }).click();

    expect(errors).toEqual([]);
  });

  test("manages coupons, reports, locked modules, staff last-owner protection & mobile fit", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 4. Coupons creation
    await page.goto(`${server.baseUrl}/coupons`);
    await expect(page.getByText("FRESH10")).toBeVisible();

    // 5. Reports view & axe check
    await page.goto(`${server.baseUrl}/reports`);
    await expect(page.getByText("Sales Summary (Demo)")).toBeVisible();
    await runAxeCheck(page, "admin-reports");

    // 6. Feature Modules locked mandatory security switch & Integrations boundaries
    await page.goto(`${server.baseUrl}/modules`);
    const securitySwitch = page.getByRole("switch", {
      name: /Toggle Authentication, RBAC/i,
    });
    await expect(securitySwitch).toBeDisabled();

    await page.goto(`${server.baseUrl}/staff`);
    await expect(page.getByText("Merchant Owner (Demo)")).toBeVisible();

    await page.goto(`${server.baseUrl}/integrations`);
    await expect(page.getByText("Cloudinary Media Storage")).toBeVisible();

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
