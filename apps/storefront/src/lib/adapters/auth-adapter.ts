import { getCheckoutAdapterData } from "./checkout-adapter";
import { DEMO_AUTH_CONFIG, UNCONFIGURED_AUTH_CONFIG } from "../data/demo-auth";
import type { AuthMethodConfig } from "../auth/types";
import type { CheckoutMerchantConfig } from "../checkout/types";

export interface AuthAdapterData {
  isDemoMode: boolean;
  authConfig: AuthMethodConfig;
  checkoutConfig: CheckoutMerchantConfig;
}

/**
 * Server-side adapter for customer authentication and account interfaces.
 * Preserves the production demo safety gate (`OKMART_ALLOW_DEMO_CATALOG="true"`).
 */
export function getAuthAdapterData(): AuthAdapterData {
  const checkoutData = getCheckoutAdapterData();

  if (!checkoutData.isDemoMode) {
    return {
      isDemoMode: false,
      authConfig: UNCONFIGURED_AUTH_CONFIG,
      checkoutConfig: checkoutData.config,
    };
  }

  return {
    isDemoMode: true,
    authConfig: DEMO_AUTH_CONFIG,
    checkoutConfig: checkoutData.config,
  };
}
