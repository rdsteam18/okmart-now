import { APP_DEFAULT_URLS, type AppTarget } from "./defaults";
import {
  formatSanitizedZodError,
  publicEnvSchema,
  type PublicConfig,
} from "./schema";

export interface RawPublicEnvInput {
  NEXT_PUBLIC_APP_URL?: string;
  NEXT_PUBLIC_ASSET_BASE_URL?: string;
}

/**
 * Direct statically analyzable NEXT_PUBLIC_* references required by Next.js
 * build-time inlining. Never serialize or spread process.env to the browser.
 */
function readStaticallyInlinedPublicEnv(): RawPublicEnvInput {
  return {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_ASSET_BASE_URL: process.env.NEXT_PUBLIC_ASSET_BASE_URL,
  };
}

export function parsePublicConfig(
  app: AppTarget,
  rawInput?: RawPublicEnvInput,
): PublicConfig {
  const source = rawInput ?? readStaticallyInlinedPublicEnv();
  const rawAppUrl = source.NEXT_PUBLIC_APP_URL?.trim();
  const effectiveAppUrl =
    rawAppUrl && rawAppUrl.length > 0 ? rawAppUrl : APP_DEFAULT_URLS[app];

  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: effectiveAppUrl,
    NEXT_PUBLIC_ASSET_BASE_URL: source.NEXT_PUBLIC_ASSET_BASE_URL,
  });

  if (!parsed.success) {
    throw formatSanitizedZodError(`public:${app}`, parsed.error);
  }

  return {
    app,
    appUrl: parsed.data.NEXT_PUBLIC_APP_URL,
    assetBaseUrl: parsed.data.NEXT_PUBLIC_ASSET_BASE_URL,
  };
}

export function getPublicConfig(app: AppTarget): PublicConfig {
  return parsePublicConfig(app);
}

export { ConfigValidationError, type PublicConfig } from "./schema";
