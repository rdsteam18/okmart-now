import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_PRODUCTS } from "../../apps/storefront/src/lib/data/demo-catalog";
import { DEMO_CHECKOUT_CONFIG } from "../../apps/storefront/src/lib/data/demo-checkout";
import {
  DEMO_ORDER_MODULE_CONFIG,
  DEMO_SYNTHETIC_KHATA_TRANSACTIONS,
  DEMO_SYNTHETIC_ORDERS,
  UNCONFIGURED_ORDER_MODULE_CONFIG,
} from "../../apps/storefront/src/lib/data/demo-orders-khata";
import {
  buildKhataAccountFromConfig,
  computeKhataUtilizationPercent,
  filterAndPaginateLedger,
  validateKhataRepaymentAmount,
} from "../../apps/storefront/src/lib/khata/helpers";
import {
  canCancelOrder,
  canRequestOrderReturn,
  canRespondToSubstitution,
  filterAndPaginateOrders,
  getReturnableQuantity,
  reconcileBuyAgainItems,
  validateReturnSelection,
} from "../../apps/storefront/src/lib/orders/helpers";
import type { Product } from "../../apps/storefront/src/lib/catalog/types";
import { useStorefrontStore } from "../../apps/storefront/src/lib/state/storefront-store";

const PRODUCTS_BY_ID: Record<string, Product> = Object.fromEntries(
  DEMO_PRODUCTS.map((p) => [p.id, p]),
);

describe("B3.7 Order Lifecycle, Tracking, Buy Again, Wishlist & Khata", () => {
  beforeEach(() => {
    useStorefrontStore.setState({
      cartItems: {},
      cartItemCount: 0,
      wishlistIds: [],
      language: "en",
    });
    useStorefrontStore.getState().logoutCustomerSession();
  });

  it("keeps payment status independent from order status and filters orders with bounded pagination", () => {
    const activePack = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-active-pack",
    )!;
    const partialReturn = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-delivered-return",
    )!;

    expect(activePack.status).toBe("packing");
    expect(activePack.paymentStatus).toBe("verification_required");
    expect(partialReturn.status).toBe("delivered");
    expect(partialReturn.paymentStatus).toBe("partially_refunded");

    const page1 = filterAndPaginateOrders({
      orders: DEMO_SYNTHETIC_ORDERS,
      category: "all",
      page: 1,
      pageSize: 4,
    });
    expect(page1.totalCount).toBe(6);
    expect(page1.totalPages).toBe(2);
    expect(page1.orders).toHaveLength(4);

    const activeOnly = filterAndPaginateOrders({
      orders: DEMO_SYNTHETIC_ORDERS,
      category: "active",
    });
    expect(activeOnly.orders.map((o) => o.id)).toEqual([
      "ord-demo-active-pack",
      "ord-demo-pickup",
    ]);

    const refSearch = filterAndPaginateOrders({
      orders: DEMO_SYNTHETIC_ORDERS,
      query: "OKM-DEMO-1031",
    });
    expect(refSearch.totalCount).toBe(1);
    expect(refSearch.orders[0]?.id).toBe("ord-demo-delivered-main");
  });

  it("validates cancellation, return quantities, and substitution permissions accurately", () => {
    const activePack = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-active-pack",
    )!;
    const pickupReady = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-pickup",
    )!;
    const deliveredReturn = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-delivered-return",
    )!;
    const olderDelayed = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-older-delayed",
    )!;

    expect(canCancelOrder(activePack, DEMO_ORDER_MODULE_CONFIG)).toBe(true);
    expect(canCancelOrder(pickupReady, DEMO_ORDER_MODULE_CONFIG)).toBe(false);
    expect(canCancelOrder(activePack, UNCONFIGURED_ORDER_MODULE_CONFIG)).toBe(
      false,
    );

    // Basmati Rice item in ord-demo-delivered-return had 2 fulfilled, 1 already returned -> max 1 left
    const riceItem = deliveredReturn.items[0]!;
    expect(getReturnableQuantity(riceItem)).toBe(1);
    expect(
      canRequestOrderReturn(deliveredReturn, DEMO_ORDER_MODULE_CONFIG),
    ).toBe(true);

    expect(
      validateReturnSelection({
        order: deliveredReturn,
        config: DEMO_ORDER_MODULE_CONFIG,
        requestedItems: [
          {
            orderItemId: riceItem.id,
            quantity: 2,
            reasonCode: "damaged",
            resolution: "return",
          },
        ],
      }),
    ).toEqual({ valid: false, errorCode: "invalid_qty" });

    expect(
      validateReturnSelection({
        order: deliveredReturn,
        config: DEMO_ORDER_MODULE_CONFIG,
        requestedItems: [
          {
            orderItemId: riceItem.id,
            quantity: 1,
            reasonCode: "damaged",
            resolution: "replacement",
          },
        ],
      }),
    ).toEqual({ valid: true });

    expect(
      canRespondToSubstitution(
        activePack.substitutions[0]!,
        DEMO_ORDER_MODULE_CONFIG,
      ),
    ).toBe(true);
    expect(
      canRespondToSubstitution(
        olderDelayed.substitutions[0]!,
        DEMO_ORDER_MODULE_CONFIG,
      ),
    ).toBe(false);
  });

  it("reconciles Buy Again at live catalog prices without auto-substituting missing or out-of-stock variants", () => {
    const deliveredMain = DEMO_SYNTHETIC_ORDERS.find(
      (o) => o.id === "ord-demo-delivered-main",
    )!;

    // Historical Onion snapshot is 4000 paise (₹40) whereas live DEMO_PRODUCTS p-02-v1 is 4200 paise (₹42)
    const { summary, cartAdditions } = reconcileBuyAgainItems({
      order: deliveredMain,
      productsById: PRODUCTS_BY_ID,
      isDemoMode: true,
    });

    expect(summary.addedCount).toBe(2);
    expect(summary.skippedCount).toBe(2);

    const onionOutcome = summary.outcomes.find((o) => o.productId === "p-02");
    expect(onionOutcome?.status).toBe("price_changed");
    expect(onionOutcome?.historicalPricePaise).toBe(4000);
    expect(onionOutcome?.currentPricePaise).toBe(4200);

    const crackersOutcome = summary.outcomes.find(
      (o) => o.productId === "p-25",
    );
    expect(crackersOutcome?.status).toBe("unavailable_product");

    const removedOutcome = summary.outcomes.find(
      (o) => o.productId === "p-removed-demo",
    );
    expect(removedOutcome?.status).toBe("unavailable_product");

    // Adding batch twice never creates duplicate cart lines for identical variant keys
    useStorefrontStore.getState().addDemoCartItemsBatch(cartAdditions);
    expect(Object.keys(useStorefrontStore.getState().cartItems)).toHaveLength(
      2,
    );

    const prodDisabled = reconcileBuyAgainItems({
      order: deliveredMain,
      productsById: PRODUCTS_BY_ID,
      isDemoMode: false,
    });
    expect(prodDisabled.summary.addedCount).toBe(0);
    expect(prodDisabled.cartAdditions).toHaveLength(0);
  });

  it("unifies Khata balances with checkout config, validates repayment bounds, and filters ledger cleanly", () => {
    const account = buildKhataAccountFromConfig(DEMO_CHECKOUT_CONFIG, true);
    expect(account.status).toBe("approved");
    expect(account.creditLimitPaise).toBe(250000);
    expect(account.outstandingPaise).toBe(50000);
    expect(account.availableCreditPaise).toBe(200000);
    expect(
      computeKhataUtilizationPercent(
        account.creditLimitPaise,
        account.outstandingPaise,
      ),
    ).toBe(20);

    // Latest synthetic ledger entry running balance matches checkout outstandingPaise (50,000)
    expect(DEMO_SYNTHETIC_KHATA_TRANSACTIONS[0]?.runningBalancePaise).toBe(
      account.outstandingPaise,
    );

    const disabledAccount = buildKhataAccountFromConfig(
      DEMO_CHECKOUT_CONFIG,
      false,
    );
    expect(disabledAccount.enabled).toBe(false);
    expect(disabledAccount.status).toBe("closed");

    expect(
      validateKhataRepaymentAmount({
        rawRupeesInput: "-100",
        outstandingPaise: 50000,
      }).valid,
    ).toBe(false);
    expect(
      validateKhataRepaymentAmount({
        rawRupeesInput: "0",
        outstandingPaise: 50000,
      }),
    ).toEqual({ valid: false, amountPaise: 0, reason: "non_positive" });
    expect(
      validateKhataRepaymentAmount({
        rawRupeesInput: "600",
        outstandingPaise: 50000,
      }),
    ).toEqual({
      valid: false,
      amountPaise: 60000,
      reason: "exceeds_outstanding",
    });
    expect(
      validateKhataRepaymentAmount({
        rawRupeesInput: "250.50",
        outstandingPaise: 50000,
      }),
    ).toEqual({ valid: true, amountPaise: 25050 });

    const ledgerPage1 = filterAndPaginateLedger({
      transactions: DEMO_SYNTHETIC_KHATA_TRANSACTIONS,
      page: 1,
      pageSize: 4,
    });
    expect(ledgerPage1.totalPages).toBe(2);
    expect(ledgerPage1.transactions).toHaveLength(4);
  });

  it("wipes order, return, substitution, invoice email, and Khata repayment overlays on logout", () => {
    const store = useStorefrontStore.getState();
    store.activateSyntheticDemoSession("mobile_otp");
    store.submitDemoOrderCancellation("ord-demo-active-pack", {
      reasonCode: "changed_mind",
      status: "pending",
      refundEligibilityLabel: { en: "Pending", hi: "लंबित" },
      requestedAtLabel: "Now",
    });
    store.respondDemoSubstitution(
      "ord-demo-active-pack",
      "sub-1042-1",
      "approved",
    );
    store.markDemoInvoiceEmailed("ord-demo-delivered-main");
    store.setDemoKhataRepaymentOutcome({
      reference: "REP-1",
      amountPaise: 10000,
      method: "upi_qr",
      status: "pending_verification",
    });

    // Wishlist stays intentionally preserved for guest continuity while private customer records clear
    store.toggleWishlistItem("p-01");

    useStorefrontStore.getState().logoutCustomerSession();
    const afterLogout = useStorefrontStore.getState();
    expect(afterLogout.sessionStatus).toBe("guest");
    expect(afterLogout.demoOrderCancellations).toEqual({});
    expect(afterLogout.demoOrderReturns).toEqual({});
    expect(afterLogout.demoSubstitutionResponses).toEqual({});
    expect(afterLogout.demoInvoiceEmailSentIds).toEqual([]);
    expect(afterLogout.demoKhataRepaymentOutcome).toBeNull();
    expect(afterLogout.wishlistIds).toEqual(["p-01"]);
  });
});
