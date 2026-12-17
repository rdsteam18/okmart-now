"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "../lib/utils";

export const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border border-[var(--okmart-input)] bg-[var(--okmart-surface)] text-[var(--okmart-primary-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors duration-[var(--okmart-duration-fast)] data-[state=checked]:border-[var(--okmart-primary)] data-[state=checked]:bg-[var(--okmart-primary)] disabled:cursor-not-allowed disabled:bg-[var(--okmart-disabled-bg)] disabled:border-[var(--okmart-disabled-border)] cursor-pointer",
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = "Checkbox";
