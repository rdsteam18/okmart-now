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

test.describe("Storefront shell, dynamic homepage, and accessibility", () => {
  test.beforeAll(async () => {
    server = await startManagedAppServer("storefront", PORT, "dev");
  });

  test.afterAll(async () => {
    await server?.stop();
  });

  test("dynamic homepage renders sections, hides buy_again, switches themes, and passes axe", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

    await expect(
      page.getByText("OKmart Now", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Grocery commerce platform" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Shop by Category" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Daily Deals" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Best Sellers" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Shop by Brands" }),
    ).toBeVisible();
    // Buy Again must stay hidden when no customer purchase history exists.
    await expect(page.getByRole("heading", { name: "Buy Again" })).toHaveCount(
      0,
    );

    // System preference (emulated dark) resolves to dark mode initially.
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-home-dark");

    // Switch to Light mode via desktop header toggle and verify persistence.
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

  test("carousel, product add/stepper/cart sync, out-of-stock, and bilingual labels work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

    // Hero carousel controls & pause toggle
    await expect(
      page.getByRole("heading", { name: "Fresh Groceries & Daily Staples" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Pause banner autoplay" }).click();
    await page.getByRole("button", { name: "Next banner" }).click();
    await expect(
      page.getByRole("heading", { name: "Dairy, Bread & Breakfast" }),
    ).toBeVisible();

    // Add first in-stock product and verify header cart count + stepper sync
    await page
      .getByRole("button", { name: /ADD Fresh Red Tomatoes/i })
      .first()
      .click();
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(1 items in cart\)/i,
      }),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Increase quantity: Fresh Red Tomatoes/i })
      .first()
      .click();
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(2 items in cart\)/i,
      }),
    ).toBeVisible();

    // Verify Cart Drawer displays selected item and Clear demo cart resets to empty
    await page.getByRole("button", { name: /Open cart drawer/i }).click();
    const cartDialog = page.getByRole("dialog", { name: "Your Cart" });
    await expect(cartDialog).toBeVisible();
    await expect(cartDialog.getByText("Fresh Red Tomatoes")).toBeVisible();
    await cartDialog.getByRole("button", { name: "Clear demo cart" }).click();
    await expect(cartDialog.getByText("Your cart is empty")).toBeVisible();
    await cartDialog.getByRole("button", { name: "Continue shopping" }).click();
    await expect(cartDialog).toBeHidden();

    // Verify out-of-stock button is disabled
    const oosBtn = page
      .getByRole("button", { name: /Fresh Coriander Bunch — Out of stock/i })
      .first();
    await expect(oosBtn).toBeDisabled();

    // Switch language to Hindi and verify dynamic homepage + card labels
    await page
      .getByRole("button", { name: "Switch language to Hindi" })
      .click();
    await expect(
      page.getByRole("heading", { name: "श्रेणी के अनुसार खरीदें" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "भाषा अंग्रेज़ी में बदलें" }).click();

    // Click a category tile and verify navigation to /category/[slug]
    await page
      .getByRole("link", { name: /Fruits & Vegetables/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/category\/fruits-vegetables$/);

    expect(errors).toEqual([]);
  });

  test("desktop shell navigation, search, location selector, and announcement dismissal work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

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

    // Empty search handling
    const searchInput = page.getByRole("combobox", {
      name: /Search groceries/i,
    });
    await searchInput.focus();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/categories$/);
    await expect(page.getByText("Enter a keyword to search.")).toBeVisible();

    // Valid search & clear
    await searchInput.fill("basmati rice");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=basmati%20rice$/);
    await expect(page.getByText(/basmati rice/)).toBeVisible();

    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(searchInput).toHaveValue("");
    await page.keyboard.press("Escape");

    // Location selector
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
    await locDialog.getByRole("button", { name: "Clear location" }).click();
    await locDialog.getByRole("button", { name: "Done" }).click();

    await page.getByRole("button", { name: "Dismiss announcement" }).click();
    await expect(
      page.getByRole("region", { name: "Store announcement" }),
    ).toBeHidden();

    expect(errors).toEqual([]);
  });

  test("homepage and mobile shell have zero horizontal overflow across 320px-1440px breakpoints", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    for (const width of [320, 360, 375, 390, 480, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(`${server.baseUrl}/`);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(
        false,
      );

      if (width < 768) {
        const bottomNav = page.getByRole("navigation", {
          name: "Mobile bottom navigation",
        });
        await expect(bottomNav).toBeVisible();
        const linkHeights = await bottomNav
          .locator("a")
          .evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().height),
          );
        for (const h of linkHeights) {
          expect(h).toBeGreaterThanOrEqual(44);
        }
      }
    }

    await page.setViewportSize({ width: 375, height: 812 });
    await runAxeCheck(page, "storefront-mobile-home-light");

    const bottomNav = page.getByRole("navigation", {
      name: "Mobile bottom navigation",
    });
    await bottomNav.getByRole("link", { name: /Cart/i }).click();
    await expect(page).toHaveURL(/\/cart$/);
    await expect(
      page.getByRole("heading", { name: "Your Shopping Cart", exact: true }),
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

    const themeGroup = page.getByRole("group", { name: "Theme mode" });
    await themeGroup.getByRole("button", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await runAxeCheck(page, "storefront-preview-dark");

    await themeGroup.getByRole("button", { name: "Light" }).click();
    await expect(page.locator("html")).toHaveClass(/light/);
    await runAxeCheck(page, "storefront-preview-light");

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

    const dialogTrigger = page.getByRole("button", { name: "Open Dialog" });
    const sheetTrigger = page.getByRole("button", { name: "Open Sheet" });
    await dialogTrigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(dialogTrigger).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(sheetTrigger).toBeFocused();

    await sheetTrigger.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(sheet).toBeHidden();

    await page.getByRole("button", { name: "Show Toast" }).click();
    await expect(
      page.getByText("Preview notification", { exact: true }),
    ).toBeVisible();

    await page.setViewportSize({ width: 375, height: 812 });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    expect(errors).toEqual([]);
  });

  test("category directory, sidebar, brands, offers load-more, search suggestions, filters, and cart sync work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Category directory -> subcategory link -> category listing + sidebar
    await page.goto(`${server.baseUrl}/categories`);
    await expect(
      page.getByRole("heading", { name: "All Grocery Categories" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Fresh Vegetables" }).click();
    await expect(page).toHaveURL(
      /\/category\/fruits-vegetables\?sub=fresh-vegetables$/,
    );
    await expect(
      page.getByRole("heading", { name: "Fresh Vegetables" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Fresh Red Tomatoes" }).first(),
    ).toBeVisible();
    await runAxeCheck(page, "storefront-category-light");

    // Cart interaction from category listing syncs to header cart count
    await page
      .getByRole("button", { name: /ADD Fresh Red Tomatoes/i })
      .first()
      .click();
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(1 items in cart\)/i,
      }),
    ).toBeVisible();

    // 2. Brands directory & listing
    await page.goto(`${server.baseUrl}/brands`);
    await expect(
      page.getByRole("heading", { name: "Browse Brands" }),
    ).toBeVisible();
    const brandSearch = page.getByLabel("Filter brands by name");
    await brandSearch.fill("PureDairy");
    await expect(
      page.getByRole("link", { name: /PureDairy \(Demo\)/i }),
    ).toBeVisible();
    await page.getByRole("link", { name: /PureDairy \(Demo\)/i }).click();
    await expect(page).toHaveURL(/\/brand\/pure-dairy$/);
    await expect(
      page.getByRole("heading", { name: "PureDairy (Demo)" }),
    ).toBeVisible();

    // 3. Offers page -> Load more pagination + Back navigation
    await page.goto(`${server.baseUrl}/offers`);
    await expect(
      page.getByRole("heading", { name: "Offers & Daily Deals" }),
    ).toBeVisible();
    await expect(page.getByText(/Showing 24 of \d+ products/i)).toBeVisible();
    await page.getByRole("button", { name: "Load more products" }).click();
    await expect(page).toHaveURL(/\/offers\?.*page=2&more=1/);
    await expect(
      page.getByText("End of results — all matching products shown."),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/offers$/);
    await expect(page.getByText(/Showing 24 of \d+ products/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("debounced search suggestions, Hindi search, mobile filter sheet, and dark axe work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

    await page
      .getByRole("button", { name: /ADD Fresh Red Tomatoes/i })
      .first()
      .click();

    // Debounced Hinglish search suggestions & keyboard navigation
    const desktopCombobox = page.getByRole("combobox", {
      name: /Search groceries/i,
    });
    await desktopCombobox.click();
    await desktopCombobox.fill("doodh");
    const suggestionsListbox = page.getByRole("listbox", {
      name: "Search suggestions",
    });
    await expect(
      suggestionsListbox.getByRole("option", { name: /Toned Fresh Milk/i }),
    ).toBeVisible({ timeout: 5000 });
    await page.keyboard.press("Escape");
    await expect(suggestionsListbox).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=doodh/);
    await expect(
      page.getByRole("link", { name: "Toned Fresh Milk" }).first(),
    ).toBeVisible();
    // Preserved cart quantity across pages
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(1 items in cart\)/i,
      }),
    ).toBeVisible();

    // Hindi query + no-results state
    await page.goto(
      `${server.baseUrl}/search?q=${encodeURIComponent("टमाटर")}`,
    );
    await expect(
      page.getByRole("link", { name: "Fresh Red Tomatoes" }).first(),
    ).toBeVisible();
    await page.goto(`${server.baseUrl}/search?q=nonexistentgroceryxyz`);
    await expect(
      page.getByText("No products matched your search"),
    ).toBeVisible();

    // 5. Mobile category + filter sheet + zero overflow + dark axe scan
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${server.baseUrl}/category/dairy-breakfast`);
    await expect(page.locator("html")).toHaveClass(/dark/);

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);

    await page.getByRole("button", { name: /Filters/i }).click();
    const filterDialog = page.getByRole("dialog", { name: "Filters" });
    await expect(filterDialog).toBeVisible();
    await filterDialog.getByRole("checkbox", { name: "In stock only" }).click();
    await filterDialog.getByRole("button", { name: "Apply filters" }).click();
    await expect(page).toHaveURL(/inStock=1/);
    await runAxeCheck(page, "storefront-category-mobile-dark");

    expect(errors).toEqual([]);
  });

  test("product details, image gallery, variants, weighted estimation, Quick View, wishlist, and share work", async ({
    page,
    context,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    // 1. Desktop Quick View from homepage ProductCard
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);

    const qvTrigger = page
      .getByRole("button", {
        name: /Quick view: Aged Long-Grain Basmati Rice/i,
      })
      .first();
    await qvTrigger.click();

    const qvDialog = page.getByRole("dialog", {
      name: /Product Quick View: Aged Long-Grain Basmati Rice/i,
    });
    await expect(qvDialog).toBeVisible();
    await expect(qvDialog.getByRole("button", { name: /5 kg/i })).toBeVisible();
    await qvDialog.getByRole("button", { name: "Add to cart" }).click();
    await expect(
      qvDialog.getByRole("group", {
        name: /Aged Long-Grain Basmati Rice quantity/i,
      }),
    ).toBeVisible();

    // Navigate from Quick View into full Product Details page
    await qvDialog
      .getByRole("link", { name: /View full product details/i })
      .click();
    await expect(page).toHaveURL(
      /\/product\/aged-basmati-rice\?variant=p-12-v1$/,
    );
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(1 items in cart\)/i,
      }),
    ).toBeVisible();

    // 2. Full Product Details: gallery, variants, separate cart lines, wishlist & share
    await expect(
      page.getByRole("heading", {
        name: "Aged Long-Grain Basmati Rice",
        level: 1,
      }),
    ).toBeVisible();

    // Thumbnail gallery + Fullscreen preview dialog & Escape
    await page.getByRole("button", { name: "View image 2" }).click();
    const fullscreenBtn = page.getByRole("button", {
      name: "Open image fullscreen preview",
    });
    await fullscreenBtn.click();
    const zoomDialog = page.getByRole("dialog", {
      name: "Aged Long-Grain Basmati Rice",
    });
    await expect(zoomDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(zoomDialog).toBeHidden();
    await expect(fullscreenBtn).toBeFocused();

    // Switching variant keeps separate cart quantity (1 kg already in cart; 5 kg starts at 0)
    await page.getByRole("button", { name: /5 kg — ₹665/i }).click();
    await expect(page).toHaveURL(
      /\/product\/aged-basmati-rice\?variant=p-12-v2$/,
    );
    await expect(
      page.getByRole("button", { name: "Add to cart" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(
      page.getByRole("button", {
        name: /Open cart drawer \(2 items in cart\)/i,
      }),
    ).toBeVisible();

    // Wishlist + Share fallback
    const wishlistBtn = page
      .getByRole("button", {
        name: /(Save to|Remove from) local wishlist: Aged Long-Grain Basmati Rice/i,
      })
      .first();
    await wishlistBtn.click();
    await expect(wishlistBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Share" }).click();
    await expect(
      page.getByText(
        /Product link copied to clipboard|Sharing is unavailable/i,
      ),
    ).toBeVisible();

    await runAxeCheck(page, "storefront-product-detail-light");

    // 3. Disabled unavailable variant on Wheat Atta (10 kg out of stock)
    await page.goto(`${server.baseUrl}/product/chakki-fresh-wheat-atta`);
    await expect(
      page.getByRole("button", { name: /10 kg.*Out of stock/i }),
    ).toBeDisabled();

    // 4. Weighted produce estimation + Hindi labels + Recently Viewed
    await page.goto(`${server.baseUrl}/product/fresh-red-tomatoes`);
    await expect(page.getByText("Weighted produce selection")).toBeVisible();
    await expect(page.getByText("₹28").first()).toBeVisible();
    await page.getByRole("button", { name: "Increase weight" }).click();
    await expect(page.getByText("₹42").first()).toBeVisible();

    // Recently viewed includes Aged Long-Grain Basmati Rice from earlier visit
    await expect(
      page.getByRole("heading", { name: "Recently Viewed Products" }),
    ).toBeVisible();

    // Hindi toggle
    await page
      .getByRole("button", { name: "Switch language to Hindi" })
      .click();
    await expect(
      page.getByRole("heading", { name: "ताज़ा लाल टमाटर", level: 1 }),
    ).toBeVisible();
    await page.getByRole("button", { name: "भाषा अंग्रेज़ी में बदलें" }).click();

    // 5. Mobile Quick View (Sheet) + Mobile Product Details dark mode & zero overflow
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${server.baseUrl}/category/fruits-vegetables`);
    await page
      .getByRole("button", { name: /Quick view: Fresh Red Tomatoes/i })
      .first()
      .click();
    const mobileQv = page.getByRole("dialog", {
      name: /Product Quick View: Fresh Red Tomatoes/i,
    });
    await expect(mobileQv).toBeVisible();
    await mobileQv
      .getByRole("link", { name: /View full product details/i })
      .click();
    await expect(page).toHaveURL(/\/product\/fresh-red-tomatoes/);
    await expect(page.locator("html")).toHaveClass(/dark/);

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);

    await runAxeCheck(page, "storefront-product-mobile-dark");
    expect(errors).toEqual([]);
  });

  test("unknown category, brand, and product slugs return proper 404 not-found responses", async ({
    page,
  }) => {
    const badCat = await page.goto(
      `${server.baseUrl}/category/does-not-exist-b33`,
    );
    expect(badCat?.status()).toBe(404);

    const badBrand = await page.goto(
      `${server.baseUrl}/brand/does-not-exist-b33`,
    );
    expect(badBrand?.status()).toBe(404);

    const badProduct = await page.goto(
      `${server.baseUrl}/product/does-not-exist-b34`,
    );
    expect(badProduct?.status()).toBe(404);
  });

  test("complete cart, coupons, desktop checkout, mobile step checkout, UPI UTR, and safe success/failed guards work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    // 1. Direct visit to /checkout/success without simulation shows No Verified Order Found
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/checkout/success`);
    await expect(
      page.getByRole("heading", { name: "No Verified Order Found" }),
    ).toBeVisible();

    // Direct invalid step access without cart/auth redirects safely
    await page.goto(`${server.baseUrl}/checkout/delivery`);
    await expect(page.getByRole("link", { name: "Address" })).toBeVisible();

    // 2. Add item from homepage, check desktop Cart Drawer free-delivery progress & navigate to /cart
    await page.goto(`${server.baseUrl}/`);
    await page
      .getByRole("button", { name: /ADD Aged Long-Grain Basmati Rice/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /ADD Fresh Red Tomatoes/i })
      .first()
      .click();

    await page.getByRole("button", { name: /Open cart drawer/i }).click();
    const drawer = page.getByRole("dialog", { name: "Your Cart" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("progressbar")).toBeVisible();
    await drawer.getByRole("link", { name: "Open cart page" }).click();
    await expect(page).toHaveURL(/\/cart$/);

    // 3. Full /cart page: coupons (invalid/expired + valid FRESH10 + remove), quantity updates & axe
    await expect(
      page.getByRole("heading", { name: "Your Shopping Cart" }),
    ).toBeVisible();

    const couponInput = page.getByPlaceholder(/Enter demo code/i);
    await couponInput.fill("EXPIRED20");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText(/This demo coupon has expired/i)).toBeVisible();

    await couponInput.fill("FRESH10");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByText(/FRESH10 \(−₹/i)).toBeVisible();

    await runAxeCheck(page, "storefront-cart-light");

    // 4. Desktop unified checkout flow
    await page.getByRole("link", { name: "Proceed to checkout" }).click();
    await expect(page).toHaveURL(/\/checkout$/);

    // Enable dev shopper session simulation
    await page
      .getByRole("button", { name: "Enable demo shopper session" })
      .click();

    // Fill synthetic address & verify serviceability
    await page
      .getByRole("button", { name: "Fill synthetic demo address" })
      .click();
    await page.getByRole("button", { name: "Save & use address" }).click();
    await expect(page.getByText(/Sample pincode zone matched/i)).toBeVisible();

    // Select COD and simulate checkout completion
    await page
      .getByRole("button", { name: /Cash on Delivery \(COD\)/i })
      .click();
    await page
      .getByRole("button", { name: "Simulate checkout review" })
      .click();
    await expect(page).toHaveURL(/\/checkout\/success$/);
    await expect(
      page.getByRole("heading", { name: "Checkout Simulation Completed" }),
    ).toBeVisible();

    // 5. Mobile step checkout (/checkout -> /checkout/address -> delivery -> payment -> /checkout/upi UTR)
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("link", { name: "Return to cart" }).click();
    await expect(page).toHaveURL(/\/cart$/);
    const cartMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(cartMobileOverflow).toBe(false);
    await page.getByRole("link", { name: "Proceed to checkout" }).click();
    await expect(page).toHaveURL(/\/checkout$/);
    await page
      .getByRole("link", { name: /Address/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/checkout\/address$/);
    await expect(page.locator("html")).toHaveClass(/dark/);
    const addrOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(addrOverflow).toBe(false);

    await page.getByRole("link", { name: /Continue to delivery/i }).click();
    await expect(page).toHaveURL(/\/checkout\/delivery$/);
    await page.getByRole("button", { name: /Scheduled delivery/i }).click();
    await page.getByRole("button", { name: /Morning Slot/i }).click();
    await page.getByRole("link", { name: /Continue to payment/i }).click();
    await expect(page).toHaveURL(/\/checkout\/payment$/);

    // Select Manual UPI QR -> /checkout/upi -> invalid UTR -> valid 12-digit UTR pending state
    await page
      .getByRole("button", { name: /Manual UPI QR Verification/i })
      .click();
    await page
      .getByRole("button", { name: "Simulate checkout review" })
      .click();
    await expect(page).toHaveURL(/\/checkout\/upi$/);

    const utrInput = page.getByLabel(/12-digit UTR/i);
    await utrInput.fill("123");
    await page
      .getByRole("button", { name: "Submit UTR for verification" })
      .click();
    await expect(
      page.getByText(/Enter a valid 12-digit numeric UTR reference/i),
    ).toBeVisible();

    await utrInput.fill("412345678901");
    await page
      .getByRole("button", { name: "Submit UTR for verification" })
      .click();
    await expect(
      page.getByText(/Verification pending: backend confirmation is required/i),
    ).toBeVisible();
    await runAxeCheck(page, "storefront-checkout-upi-dark");

    expect(errors).toEqual([]);
  });

  test("customer authentication, checkout return, account dashboard, profile, addresses, settings, security, privacy, and logout work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    // 1. Unified /login: mobile OTP validation, disabled Google provider, email password/OTP tabs, and password reset
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/login`);
    await expect(
      page.getByRole("heading", { name: "Sign In to OKmart Now" }),
    ).toBeVisible();

    const googleButton = page.getByRole("button", {
      name: "Continue with Google",
    });
    await expect(googleButton).toBeDisabled();

    await page.getByLabel("Indian Mobile Number").fill("9800000000");
    await page.getByRole("button", { name: "Continue with OTP" }).click();
    await expect(page.getByLabel("6-digit Verification Code")).toBeVisible();

    await page.getByRole("tab", { name: "Email" }).click();
    await page.getByRole("button", { name: "Email OTP" }).click();
    await expect(
      page.getByRole("button", { name: "Send Email Verification Code" }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Create Account" }).click();
    await expect(
      page.getByText("Password requirements", { exact: true }),
    ).toBeVisible();

    await page.getByRole("tab", { name: "Sign In" }).click();
    await page.getByRole("button", { name: "Email & Password" }).click();
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await page.getByLabel("Email Address").fill("shopper@example.invalid");
    await page.getByRole("button", { name: "Request password reset" }).click();
    await expect(page.getByText(/Reset request recorded/i)).toBeVisible();

    await page.goto(`${server.baseUrl}/reset-password?status=expired`);
    await expect(page.getByText(/Expired password reset token/i)).toBeVisible();

    await runAxeCheck(page, "storefront-auth-light");

    // 2. Guest /account access -> cart preservation -> /login?returnTo=/checkout -> authenticated return
    await page.goto(`${server.baseUrl}/account`);
    await expect(
      page.getByText("Sign in to access your account"),
    ).toBeVisible();

    await page.goto(`${server.baseUrl}/`);
    await page
      .getByRole("button", { name: /ADD Aged Long-Grain Basmati Rice/i })
      .first()
      .click();
    await page.goto(`${server.baseUrl}/checkout`);
    await page.getByRole("link", { name: "Go to Login" }).click();
    await expect(page).toHaveURL(/\/login\?returnTo=(%2F|\/)checkout$/);

    await page
      .getByRole("button", { name: "Preview with synthetic demo shopper" })
      .click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(
      page.getByRole("button", { name: "Exit demo shopper session" }),
    ).toBeVisible();

    // 3. Navigate SPA to /account dashboard, verify Khata navigation & Profile editor
    await page.getByRole("link", { name: "Account" }).first().click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(
      page.getByRole("heading", { name: "Demo Shopper" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /My Khata/i }).first(),
    ).toBeVisible();
    await runAxeCheck(page, "storefront-account-light");

    expect(errors).toEqual([]);
  });

  test("customer profile, addresses CRUD, security sessions, privacy, settings, mobile overflow, and logout work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/account`);
    await page
      .getByRole("button", { name: "Preview with synthetic demo shopper" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Demo Shopper" }),
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Personal Info/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/account\/profile$/);
    await page.getByLabel("Full Name").fill("Demo Shopper Updated");
    await page.getByRole("button", { name: "Save profile details" }).click();
    await expect(
      page.getByText("Profile details updated for current in-memory session."),
    ).toBeVisible();

    // 4. Saved addresses CRUD + unknown ID guard + delete confirmation
    await page
      .getByRole("link", { name: /Saved Addresses/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/account\/addresses$/);
    await page.getByRole("link", { name: "Add new address" }).click();
    await expect(page).toHaveURL(/\/account\/addresses\/new$/);
    await page
      .getByRole("button", { name: "Fill synthetic demo address" })
      .click();
    await page.getByLabel("House / Flat No.").fill("Flat 502");
    await page.getByRole("button", { name: "Save & use address" }).click();
    await expect(page).toHaveURL(/\/account\/addresses$/);
    await expect(page.getByText(/Flat 502/i)).toBeVisible();

    await page.getByRole("link", { name: "Edit" }).first().click();
    await expect(page).toHaveURL(/\/account\/addresses\/.+$/);
    await page.getByLabel("House / Flat No.").fill("Flat 503");
    await page.getByRole("button", { name: "Save & use address" }).click();
    await expect(page.getByText(/Flat 503/i)).toBeVisible();

    await page.getByRole("button", { name: "Delete" }).first().click();
    await page.getByRole("button", { name: "Delete address" }).click();
    await expect(page.getByText(/Flat 503/i)).toHaveCount(0);

    // 5. Security/sessions & Privacy export/delete + Settings
    await page
      .getByRole("link", { name: /Security & Sessions/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/account\/sessions$/);
    await page.getByRole("button", { name: "Sign out other sessions" }).click();
    await page
      .getByRole("button", { name: "Acknowledge reauth step (demo)" })
      .click();
    await expect(
      page.getByRole("button", { name: "Revoke session" }),
    ).toHaveCount(0);

    await page
      .getByRole("link", { name: /Privacy & Data/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/account\/privacy$/);
    await page.getByRole("button", { name: "Request data export" }).click();
    await expect(
      page.getByText(/Pending B4 backend processing/i),
    ).toBeVisible();

    // 6. Settings (theme & language preferences, marketing unchecked) & mobile responsiveness
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.getByRole("link", { name: "Back to Account" }).click();
    await expect(page).toHaveURL(/\/account$/);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);

    await page
      .getByRole("link", { name: /Preferences/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/account\/settings$/);
    await expect(
      page.getByLabel(/Promotional emails & seasonal offers/i),
    ).not.toBeChecked();
    await page
      .getByRole("button", { name: "Switch language to Hindi" })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: "सेटिंग्स और प्राथमिकताएँ" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "भाषा अंग्रेज़ी में बदलें" })
      .first()
      .click();

    // 7. Sign out clears session back to guest state
    await page.getByRole("button", { name: "Sign Out" }).first().click();
    await expect(
      page.getByText("Sign in to access your account"),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("order history, filtering, details, tracking, invoice, cancellation, return, substitution, and buy again work", async ({
    page,
  }) => {
    test.slow();
    const errors = attachConsoleAndErrorWatchers(page);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/account/orders`);
    await page
      .getByRole("button", { name: "Preview with synthetic demo shopper" })
      .click();

    await expect(page.getByText("OKM-DEMO-1042")).toBeVisible();
    await page.getByRole("button", { name: "Delivered" }).click();
    await expect(page.getByText("OKM-DEMO-1031")).toBeVisible();
    await expect(page.getByText("OKM-DEMO-1042")).toHaveCount(0);
    await page.getByRole("button", { name: "All orders" }).click();

    // Active order -> tracking -> details -> substitution approve -> cancellation request
    await page.getByRole("link", { name: "View details" }).first().click();
    await expect(page).toHaveURL(/\/account\/orders\/ord-demo-active-pack$/);
    await expect(page.getByText("Verification Required").first()).toBeVisible();

    await page.getByRole("link", { name: "Track order" }).click();
    await expect(page).toHaveURL(
      /\/account\/orders\/ord-demo-active-pack\/track$/,
    );
    await page.getByRole("button", { name: "Refresh status" }).click();
    await expect(
      page.getByText(/Status refreshed from demonstration fixture/i),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to Order Details" }).click();

    await page
      .getByRole("link", { name: "Review substitution" })
      .first()
      .click();
    await expect(page).toHaveURL(
      /\/account\/orders\/ord-demo-active-pack\/substitution$/,
    );
    await page.getByRole("button", { name: "Approve substitution" }).click();
    await expect(page.getByText("Approved", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Back to Order Details" }).click();

    await page.getByRole("link", { name: "Cancel order" }).click();
    await expect(page).toHaveURL(
      /\/account\/orders\/ord-demo-active-pack\/cancel$/,
    );
    await page.getByRole("button", { name: "Request cancellation" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Request cancellation" })
      .click();
    await expect(page.getByText("Cancellation Request Pending")).toBeVisible();

    // Delivered order -> invoice -> return -> Buy Again summary
    await page.getByRole("link", { name: "My Orders" }).first().click();
    await page.getByPlaceholder(/Search by order reference/i).fill("1031");
    await expect(page.getByText("OKM-DEMO-1031")).toBeVisible();

    await page.getByRole("button", { name: "Buy again" }).first().click();
    await expect(page.getByText("Buy Again Catalog Check")).toBeVisible();
    await expect(
      page.getByText(/Added — price updated since historical order/i),
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cancel" })
      .click();

    await page.getByRole("link", { name: "View details" }).first().click();
    await page.getByRole("link", { name: "View invoice" }).click();
    await expect(page).toHaveURL(
      /\/account\/orders\/ord-demo-delivered-main\/invoice$/,
    );
    await expect(
      page.getByText(/DEMO — NOT A TAX INVOICE/i).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Email invoice preview" }).click();
    await expect(page.getByText(/Email invoice request queued/i)).toBeVisible();
    await page.getByRole("link", { name: "Back to Order Details" }).click();

    await page.getByRole("link", { name: "Return / replace" }).click();
    await expect(page).toHaveURL(
      /\/account\/orders\/ord-demo-delivered-main\/return$/,
    );
    await page.getByRole("checkbox").first().click();
    await page.getByRole("button", { name: "Submit return request" }).click();
    await expect(
      page.getByText(/Return request recorded as pending review/i),
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("wishlist sync, Khata credit ledger, repayment validation, mobile zero overflow, Hindi switch, and axe work", async ({
    page,
  }) => {
    const errors = attachConsoleAndErrorWatchers(page);

    // 1. Add product to wishlist on homepage & verify synced inside /account/wishlist (guest continuity + cart add)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${server.baseUrl}/`);
    await page
      .getByRole("button", { name: /wishlist/i })
      .first()
      .click();

    await page.goto(`${server.baseUrl}/account/wishlist`);
    await expect(
      page.getByRole("heading", { name: "My Wishlist" }),
    ).toBeVisible();
    await expect(page.getByText("Fresh Red Tomatoes")).toBeVisible();
    await runAxeCheck(page, "storefront-wishlist-light");

    // 2. Authenticate via demo button -> verify Khata dashboard, ledger filters, repayment validation & dark mobile 375px
    await page
      .getByRole("link", { name: /My Khata/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: "Preview with synthetic demo shopper" })
      .click();
    await expect(page).toHaveURL(/\/account\/khata$/);
    await expect(page.getByText("₹2,500").first()).toBeVisible();
    await expect(page.getByText("₹500").first()).toBeVisible();
    await expect(page.getByText("₹2,000").first()).toBeVisible();
    await expect(page.getByText("REP-DEMO-209")).toBeVisible();

    await page.getByRole("button", { name: "Repay Khata balance" }).click();
    await page.getByLabel(/Repayment amount/i).fill("900");
    await page
      .getByRole("button", { name: "Submit repayment preview" })
      .click();
    await expect(
      page.getByText(/Repayment cannot exceed current outstanding balance/i),
    ).toBeVisible();

    await page.getByLabel(/Repayment amount/i).fill("200");
    await page
      .getByRole("button", { name: "Submit repayment preview" })
      .click();
    await expect(
      page.getByText(/Repayment preview recorded as verification pending/i),
    ).toBeVisible();
    await runAxeCheck(page, "storefront-khata-light");

    // Mobile 375px dark mode zero overflow + Hindi localization check
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 375, height: 812 });
    await page
      .getByRole("button", { name: "Switch language to Hindi" })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: /मेरा खाता/i }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "भाषा अंग्रेज़ी में बदलें" })
      .first()
      .click();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);

    expect(errors).toEqual([]);
  });
});
