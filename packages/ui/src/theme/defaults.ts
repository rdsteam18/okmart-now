export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type ThemeFontOption = "inter-noto" | "system";

export interface ThemePalette {
  background: string;
  surface: string;
  foreground: string;
  primary: string;
  secondary: string;
}

export interface ThemeConfig {
  storeName: string;
  primaryColor: string;
  secondaryColor: string;
  lightPalette: ThemePalette;
  darkPalette: ThemePalette;
  logoRef?: string;
  faviconRef?: string;
  borderRadius: number;
  font: ThemeFontOption;
  defaultMode: ThemeMode;
  storageKey: string;
}

export type ThemeConfigInput = Partial<{
  storeName: string;
  primaryColor: string;
  secondaryColor: string;
  lightPalette: Partial<ThemePalette>;
  darkPalette: Partial<ThemePalette>;
  logoRef: string;
  faviconRef: string;
  borderRadius: number;
  font: ThemeFontOption;
  defaultMode: ThemeMode;
  storageKey: string;
}>;

export const DEFAULT_LIGHT_PALETTE: ThemePalette = {
  background: "#F0FDF9",
  surface: "#FFFFFF",
  foreground: "#18251F",
  primary: "#047857",
  secondary: "#FBBF24",
};

export const DEFAULT_DARK_PALETTE: ThemePalette = {
  background: "#101816",
  surface: "#1C2824",
  foreground: "#F1F5F3",
  primary: "#6EE7B7",
  secondary: "#FBBF24",
};

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  storeName: "OKmart Now",
  primaryColor: DEFAULT_LIGHT_PALETTE.primary,
  secondaryColor: DEFAULT_LIGHT_PALETTE.secondary,
  lightPalette: DEFAULT_LIGHT_PALETTE,
  darkPalette: DEFAULT_DARK_PALETTE,
  borderRadius: 12,
  font: "inter-noto",
  defaultMode: "system",
  storageKey: "okmart-theme",
};

export const STOREFRONT_THEME_CONFIG: ThemeConfig = {
  ...DEFAULT_THEME_CONFIG,
  storeName: "OKmart Now",
  storageKey: "okmart-storefront-theme",
};

export const ADMIN_THEME_CONFIG: ThemeConfig = {
  ...DEFAULT_THEME_CONFIG,
  storeName: "OKmart Now Admin",
  storageKey: "okmart-admin-theme",
};
