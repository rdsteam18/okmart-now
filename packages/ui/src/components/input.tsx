import * as React from "react";
import { cn } from "../lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex min-h-11 w-full rounded-[var(--okmart-radius)] border border-[var(--okmart-input)] bg-[var(--okmart-surface)] px-3.5 py-2 text-sm text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors duration-[var(--okmart-duration-fast)] placeholder:text-[var(--okmart-muted-fg)] aria-[invalid=true]:border-[var(--okmart-error)] disabled:cursor-not-allowed disabled:bg-[var(--okmart-disabled-bg)] disabled:text-[var(--okmart-disabled-fg)] disabled:border-[var(--okmart-disabled-border)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
