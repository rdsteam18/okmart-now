import type { AuthMethodConfig } from "../auth/types";
import type { Product } from "../catalog/types";
import type { CheckoutMerchantConfig } from "../checkout/types";
import {
  DEMO_ORDER_MODULE_CONFIG,
  DEMO_SYNTHETIC_KHATA_TRANSACTIONS,
  DEMO_SYNTHETIC_ORDERS,
  UNCONFIGURED_ORDER_MODULE_CONFIG,
} from "../data/demo-orders-khata";
import { buildKhataAccountFromConfig } from "../khata/helpers";
import type {
  KhataAccountRecord,
  KhataLedgerTransaction,
} from "../khata/types";
import type { OrderModuleConfig, OrderRecord } from "../orders/types";
import { getAuthAdapterData } from "./auth-adapter";
import { getCheckoutAdapterData } from "./checkout-adapter";

export interface OrdersAdapterData {
  isDemoMode: boolean;
  authConfig: AuthMethodConfig;
  orderConfig: OrderModuleConfig;
  orders: OrderRecord[];
  productsById: Record<string, Product>;
}

export interface KhataAdapterData {
  isDemoMode: boolean;
  authConfig: AuthMethodConfig;
  checkoutConfig: CheckoutMerchantConfig;
  khataAccount: KhataAccountRecord;
  transactions: KhataLedgerTransaction[];
}

export interface WishlistAdapterData {
  isDemoMode: boolean;
  authConfig: AuthMethodConfig;
  productsById: Record<string, Product>;
}

export function getOrdersAdapterData(): OrdersAdapterData {
  const { authConfig } = getAuthAdapterData();
  const checkoutData = getCheckoutAdapterData();

  if (!checkoutData.isDemoMode) {
    return {
      isDemoMode: false,
      authConfig,
      orderConfig: UNCONFIGURED_ORDER_MODULE_CONFIG,
      orders: [],
      productsById: {},
    };
  }

  return {
    isDemoMode: true,
    authConfig,
    orderConfig: DEMO_ORDER_MODULE_CONFIG,
    orders: DEMO_SYNTHETIC_ORDERS,
    productsById: checkoutData.productsById,
  };
}

export function getOrderDetailAdapterData(orderId: string): {
  isDemoMode: boolean;
  authConfig: AuthMethodConfig;
  orderConfig: OrderModuleConfig;
  order: OrderRecord | null;
  productsById: Record<string, Product>;
} {
  const data = getOrdersAdapterData();
  if (!data.isDemoMode) {
    return { ...data, order: null };
  }
  const order = data.orders.find((o) => o.id === orderId) ?? null;
  return {
    isDemoMode: data.isDemoMode,
    authConfig: data.authConfig,
    orderConfig: data.orderConfig,
    order,
    productsById: data.productsById,
  };
}

export function getKhataAdapterData(): KhataAdapterData {
  const { authConfig, checkoutConfig, isDemoMode } = getAuthAdapterData();
  const khataAccount = buildKhataAccountFromConfig(
    checkoutConfig,
    authConfig.khataEnabled,
  );

  if (!isDemoMode) {
    return {
      isDemoMode: false,
      authConfig,
      checkoutConfig,
      khataAccount,
      transactions: [],
    };
  }

  return {
    isDemoMode: true,
    authConfig,
    checkoutConfig,
    khataAccount,
    transactions: DEMO_SYNTHETIC_KHATA_TRANSACTIONS,
  };
}

export function getWishlistAdapterData(): WishlistAdapterData {
  const { authConfig } = getAuthAdapterData();
  const checkoutData = getCheckoutAdapterData();

  return {
    isDemoMode: checkoutData.isDemoMode,
    authConfig,
    productsById: checkoutData.isDemoMode ? checkoutData.productsById : {},
  };
}
