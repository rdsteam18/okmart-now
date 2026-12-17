import { getPublicConfig, type PublicConfig } from "@okmart/config/public";

export function getAdminPublicConfig(): PublicConfig {
  return getPublicConfig("admin");
}
