import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)]",
        secondary:
          "border-transparent bg-[var(--okmart-secondary)] text-[var(--okmart-secondary-fg)]",
        outline:
          "border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)]",
        success:
          "border-[var(--okmart-success-border)] bg-[var(--okmart-success-soft)] text-[var(--okmart-success-soft-fg)]",
        warning:
          "border-[var(--okmart-warning-border)] bg-[var(--okmart-warning-soft)] text-[var(--okmart-warning-soft-fg)]",
        error:
          "border-[var(--okmart-error-border)] bg-[var(--okmart-error-soft)] text-[var(--okmart-error-soft-fg)]",
        info: "border-[var(--okmart-info-border)] bg-[var(--okmart-info-soft)] text-[var(--okmart-info-soft-fg)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
