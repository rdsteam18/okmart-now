"use client";

import * as React from "react";
import {
  DEFAULT_THEME_CONFIG,
  type ResolvedTheme,
  type ThemeConfig,
  type ThemeConfigInput,
  type ThemeMode,
} from "./defaults";
import {
  getContrastForeground,
  resolveThemeConfig,
  sanitizeThemeMode,
} from "./schema";

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  cycleMode: () => void;
  config: ThemeConfig;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
  config?: ThemeConfigInput;
  baseConfig?: ThemeConfig;
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyAllowlistedThemeVars(
  root: HTMLElement,
  config: ThemeConfig,
  resolved: ResolvedTheme,
) {
  const palette =
    resolved === "dark" ? config.darkPalette : config.lightPalette;

  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;

  root.style.setProperty("--okmart-bg", palette.background);
  root.style.setProperty("--okmart-surface", palette.surface);
  root.style.setProperty("--okmart-popover", palette.surface);
  root.style.setProperty("--okmart-fg", palette.foreground);
  root.style.setProperty("--okmart-surface-fg", palette.foreground);
  root.style.setProperty("--okmart-popover-fg", palette.foreground);
  root.style.setProperty("--okmart-primary", palette.primary);
  root.style.setProperty(
    "--okmart-primary-fg",
    getContrastForeground(palette.primary),
  );
  root.style.setProperty("--okmart-secondary", palette.secondary);
  root.style.setProperty(
    "--okmart-secondary-fg",
    getContrastForeground(palette.secondary),
  );
  root.style.setProperty("--okmart-ring", palette.primary);
  root.style.setProperty("--okmart-radius", `${config.borderRadius}px`);

  if (config.font === "system") {
    root.style.setProperty(
      "--okmart-font-sans",
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    );
  } else {
    root.style.setProperty(
      "--okmart-font-sans",
      '"Inter Variable", "Inter", "Noto Sans Devanagari", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    );
  }
}

export function ThemeProvider({
  children,
  config,
  baseConfig = DEFAULT_THEME_CONFIG,
}: ThemeProviderProps) {
  const resolvedConfig = React.useMemo(
    () => resolveThemeConfig(config, baseConfig),
    [config, baseConfig],
  );

  const [mode, setModeState] = React.useState<ThemeMode>(
    resolvedConfig.defaultMode,
  );
  const [systemTheme, setSystemTheme] = React.useState<ResolvedTheme>("light");

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(resolvedConfig.storageKey);
      if (stored) {
        setModeState(sanitizeThemeMode(stored, resolvedConfig.defaultMode));
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes.
    }
    setSystemTheme(getSystemTheme());

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () =>
      setSystemTheme(media.matches ? "dark" : "light");
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [resolvedConfig.storageKey, resolvedConfig.defaultMode]);

  const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;

  React.useEffect(() => {
    applyAllowlistedThemeVars(
      document.documentElement,
      resolvedConfig,
      resolvedTheme,
    );
  }, [resolvedConfig, resolvedTheme]);

  const setMode = React.useCallback(
    (nextMode: ThemeMode) => {
      const safeMode = sanitizeThemeMode(nextMode, resolvedConfig.defaultMode);
      setModeState(safeMode);
      try {
        window.localStorage.setItem(resolvedConfig.storageKey, safeMode);
      } catch {
        // Ignore storage write errors.
      }
    },
    [resolvedConfig.storageKey, resolvedConfig.defaultMode],
  );

  const cycleMode = React.useCallback(() => {
    const order: ThemeMode[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
  }, [mode, setMode]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      setMode,
      cycleMode,
      config: resolvedConfig,
    }),
    [mode, resolvedTheme, setMode, cycleMode, resolvedConfig],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
