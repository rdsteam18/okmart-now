"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "../lib/utils";
import { type ThemeMode } from "./defaults";
import { useTheme } from "./theme-provider";

const MODE_OPTIONS: ReadonlyArray<{
  value: ThemeMode;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export interface ThemeToggleProps {
  variant?: "segmented" | "compact";
  className?: string;
}

export function ThemeToggle({
  variant = "segmented",
  className,
}: ThemeToggleProps) {
  const { mode, resolvedTheme, setMode, cycleMode } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (variant === "compact") {
    const ActiveIcon = !mounted
      ? Monitor
      : mode === "system"
        ? Monitor
        : resolvedTheme === "dark"
          ? Moon
          : Sun;

    const currentLabel = !mounted
      ? "Theme"
      : `${mode.charAt(0).toUpperCase()}${mode.slice(1)}`;

    return (
      <button
        type="button"
        onClick={cycleMode}
        aria-label={`Switch theme mode (current: ${currentLabel})`}
        className={cn(
          "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-3 text-sm font-medium text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors hover:bg-[var(--okmart-muted)]",
          className,
        )}
      >
        <ActiveIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{currentLabel}</span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)] p-1",
        className,
      )}
    >
      {MODE_OPTIONS.map(({ value, label, Icon }) => {
        const isActive = mounted && mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => setMode(value)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--okmart-radius-sm,8px)] px-3 text-sm font-medium transition-colors sm:min-h-9",
              isActive
                ? "bg-[var(--okmart-surface)] text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)]"
                : "text-[var(--okmart-muted-fg)] hover:text-[var(--okmart-fg)]",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
