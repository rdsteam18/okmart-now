import {
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
  DEFAULT_THEME_CONFIG,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeFontOption,
  type ThemeMode,
  type ThemePalette,
} from "./defaults";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_STORAGE_KEY_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const SAFE_STORE_NAME_RE = /^[\p{L}\p{N}\s.&'()\-]{1,80}$/u;

const ALLOWED_MODES: ReadonlySet<ThemeMode> = new Set([
  "light",
  "dark",
  "system",
]);
const ALLOWED_FONTS: ReadonlySet<ThemeFontOption> = new Set([
  "inter-noto",
  "system",
]);

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function sanitizeBorderRadius(value: unknown, fallback = 12): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const rounded = Math.round(value);
  if (rounded < 0) return 0;
  if (rounded > 24) return 24;
  return rounded;
}

export function sanitizeAssetRef(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 256) return undefined;
  // Allow only relative static paths or explicit https URLs without control/CSS characters
  if (/[;{}<>'"`\s]/.test(trimmed)) return undefined;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("https://")) return trimmed;
  return undefined;
}

export function sanitizeStoreName(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return SAFE_STORE_NAME_RE.test(trimmed) ? trimmed : fallback;
}

export function sanitizeStorageKey(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return SAFE_STORAGE_KEY_RE.test(trimmed) ? trimmed : fallback;
}

export function sanitizeThemeMode(
  value: unknown,
  fallback: ThemeMode = "system",
): ThemeMode {
  return typeof value === "string" && ALLOWED_MODES.has(value as ThemeMode)
    ? (value as ThemeMode)
    : fallback;
}

export function sanitizeFontOption(
  value: unknown,
  fallback: ThemeFontOption = "inter-noto",
): ThemeFontOption {
  return typeof value === "string" && ALLOWED_FONTS.has(value as ThemeFontOption)
    ? (value as ThemeFontOption)
    : fallback;
}

function relativeLuminance(hex: string): number {
  const clean = hex.slice(1);
  const channels = [0, 2, 4].map((offset) => {
    const srgb = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Picks an accessible foreground (#FFFFFF or #18251F) for any validated #RRGGBB color.
 */
export function getContrastForeground(hexColor: string): string {
  const safeHex = sanitizeHexColor(hexColor, DEFAULT_LIGHT_PALETTE.primary);
  const bgLum = relativeLuminance(safeHex);
  const whiteContrast = contrastRatio(bgLum, 1);
  const darkInk = "#18251F";
  const darkContrast = contrastRatio(bgLum, relativeLuminance(darkInk));
  return whiteContrast >= darkContrast ? "#FFFFFF" : darkInk;
}

function resolvePalette(
  input: Partial<ThemePalette> | undefined,
  fallback: ThemePalette,
): ThemePalette {
  return {
    background: sanitizeHexColor(input?.background, fallback.background),
    surface: sanitizeHexColor(input?.surface, fallback.surface),
    foreground: sanitizeHexColor(input?.foreground, fallback.foreground),
    primary: sanitizeHexColor(input?.primary, fallback.primary),
    secondary: sanitizeHexColor(input?.secondary, fallback.secondary),
  };
}

export function resolveThemeConfig(
  input?: ThemeConfigInput,
  base: ThemeConfig = DEFAULT_THEME_CONFIG,
): ThemeConfig {
  const primaryColor = sanitizeHexColor(
    input?.primaryColor,
    base.primaryColor,
  );
  const secondaryColor = sanitizeHexColor(
    input?.secondaryColor,
    base.secondaryColor,
  );

  const lightPalette = resolvePalette(
    {
      ...input?.lightPalette,
      primary: input?.lightPalette?.primary ?? primaryColor,
      secondary: input?.lightPalette?.secondary ?? secondaryColor,
    },
    base.lightPalette,
  );

  const darkPalette = resolvePalette(
    {
      ...input?.darkPalette,
      secondary: input?.darkPalette?.secondary ?? secondaryColor,
    },
    base.darkPalette,
  );

  return {
    storeName: sanitizeStoreName(input?.storeName, base.storeName),
    primaryColor,
    secondaryColor,
    lightPalette,
    darkPalette,
    logoRef: sanitizeAssetRef(input?.logoRef) ?? base.logoRef,
    faviconRef: sanitizeAssetRef(input?.faviconRef) ?? base.faviconRef,
    borderRadius: sanitizeBorderRadius(input?.borderRadius, base.borderRadius),
    font: sanitizeFontOption(input?.font, base.font),
    defaultMode: sanitizeThemeMode(input?.defaultMode, base.defaultMode),
    storageKey: sanitizeStorageKey(input?.storageKey, base.storageKey),
  };
}

export { DEFAULT_LIGHT_PALETTE, DEFAULT_DARK_PALETTE };
