import * as React from "react";
import { cn } from "../lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-24 w-full rounded-[var(--okmart-radius)] border border-[var(--okmart-input)] bg-[var(--okmart-surface)] px-3.5 py-2.5 text-sm text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors duration-[var(--okmart-duration-fast)] placeholder:text-[var(--okmart-muted-fg)] aria-[invalid=true]:border-[var(--okmart-error)] disabled:cursor-not-allowed disabled:bg-[var(--okmart-disabled-bg)] disabled:text-[var(--okmart-disabled-fg)] disabled:border-[var(--okmart-disabled-border)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
