import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--okmart-radius)] font-medium transition-colors duration-[var(--okmart-duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--okmart-ring)] disabled:pointer-events-none disabled:bg-[var(--okmart-disabled-bg)] disabled:text-[var(--okmart-disabled-fg)] disabled:border-[var(--okmart-disabled-border)] cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)] shadow-[var(--okmart-shadow-sm)] hover:opacity-90",
        secondary:
          "bg-[var(--okmart-secondary)] text-[var(--okmart-secondary-fg)] shadow-[var(--okmart-shadow-sm)] hover:opacity-90",
        outline:
          "border border-[var(--okmart-border)] bg-[var(--okmart-surface)] text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
        ghost:
          "bg-transparent text-[var(--okmart-fg)] hover:bg-[var(--okmart-muted)]",
        destructive:
          "bg-[var(--okmart-error)] text-[var(--okmart-error-fg)] shadow-[var(--okmart-shadow-sm)] hover:opacity-90",
      },
      size: {
        sm: "min-h-11 px-3 text-sm sm:min-h-9",
        md: "min-h-11 px-4 text-sm",
        lg: "min-h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, type = "button", ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export interface IconButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label">,
    VariantProps<typeof buttonVariants> {
  "aria-label": string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { className, variant = "outline", size = "md", type = "button", ...props },
    ref,
  ) => {
    const sizeClasses =
      size === "sm"
        ? "h-11 w-11 sm:h-9 sm:w-9"
        : size === "lg"
          ? "h-12 w-12"
          : "h-11 w-11";
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          buttonVariants({ variant, size }),
          "px-0 shrink-0",
          sizeClasses,
          className,
        )}
        {...props}
      />
    );
  },
);
IconButton.displayName = "IconButton";
