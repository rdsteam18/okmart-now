export {
  ADMIN_THEME_CONFIG,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
  DEFAULT_THEME_CONFIG,
  STOREFRONT_THEME_CONFIG,
  type ResolvedTheme,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeFontOption,
  type ThemeMode,
  type ThemePalette,
} from "./defaults";
export {
  getContrastForeground,
  resolveThemeConfig,
  sanitizeAssetRef,
  sanitizeBorderRadius,
  sanitizeFontOption,
  sanitizeHexColor,
  sanitizeStorageKey,
  sanitizeStoreName,
  sanitizeThemeMode,
} from "./schema";
export { ThemeProvider, useTheme } from "./theme-provider";
export { ThemeScript } from "./theme-script";
export { ThemeToggle, type ThemeToggleProps } from "./theme-toggle";
