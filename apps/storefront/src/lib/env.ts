import { getPublicConfig, type PublicConfig } from "@okmart/config/public";

export function getStorefrontPublicConfig(): PublicConfig {
  return getPublicConfig("storefront");
}
