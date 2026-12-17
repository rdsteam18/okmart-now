"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "../lib/utils";

export type ToastVariant = "default" | "success" | "warning" | "error" | "info";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends ToastInput {
  id: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const TOAST_VARIANT_CLASSES: Record<ToastVariant, string> = {
  default:
    "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-surface-fg)]",
  success:
    "border-[var(--okmart-success-border)] bg-[var(--okmart-success-soft)] text-[var(--okmart-success-soft-fg)]",
  warning:
    "border-[var(--okmart-warning-border)] bg-[var(--okmart-warning-soft)] text-[var(--okmart-warning-soft-fg)]",
  error:
    "border-[var(--okmart-error-border)] bg-[var(--okmart-error-soft)] text-[var(--okmart-error-soft-fg)]",
  info: "border-[var(--okmart-info-border)] bg-[var(--okmart-info-soft)] text-[var(--okmart-info-soft-fg)]",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const counterRef = React.useRef(0);

  const toast = React.useCallback((input: ToastInput) => {
    counterRef.current += 1;
    const id = `okmart-toast-${counterRef.current}`;
    setItems((prev) => [
      ...prev.slice(-3),
      { ...input, id, variant: input.variant ?? "default" },
    ]);
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={4500}>
        {children}
        {items.map((item) => (
          <ToastPrimitive.Root
            key={item.id}
            duration={item.duration ?? 4500}
            onOpenChange={(open) => {
              if (!open) dismiss(item.id);
            }}
            className={cn(
              "flex w-full items-start justify-between gap-3 rounded-[var(--okmart-radius)] border p-4 shadow-[var(--okmart-shadow-lg)]",
              TOAST_VARIANT_CLASSES[item.variant],
            )}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <ToastPrimitive.Title className="text-sm font-semibold">
                {item.title}
              </ToastPrimitive.Title>
              {item.description ? (
                <ToastPrimitive.Description className="text-xs opacity-90">
                  {item.description}
                </ToastPrimitive.Description>
              ) : null}
            </div>
            <ToastPrimitive.Close
              aria-label="Dismiss notification"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] opacity-75 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[var(--okmart-z-toast)] flex max-h-screen w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
