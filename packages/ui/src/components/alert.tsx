import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "../lib/utils";

export const alertVariants = cva(
  "relative flex w-full gap-3 rounded-[var(--okmart-radius)] border p-4 text-sm",
  {
    variants: {
      variant: {
        info: "border-[var(--okmart-info-border)] bg-[var(--okmart-info-soft)] text-[var(--okmart-info-soft-fg)]",
        success:
          "border-[var(--okmart-success-border)] bg-[var(--okmart-success-soft)] text-[var(--okmart-success-soft-fg)]",
        warning:
          "border-[var(--okmart-warning-border)] bg-[var(--okmart-warning-soft)] text-[var(--okmart-warning-soft-fg)]",
        error:
          "border-[var(--okmart-error-border)] bg-[var(--okmart-error-soft)] text-[var(--okmart-error-soft-fg)]",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

const ALERT_ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
} as const;

export interface AlertProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

export function Alert({
  className,
  variant = "info",
  children,
  ...props
}: AlertProps) {
  const safeVariant = variant ?? "info";
  const StatusIcon = ALERT_ICONS[safeVariant];
  const role =
    safeVariant === "error" || safeVariant === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={cn(alertVariants({ variant: safeVariant }), className)}
      {...props}
    >
      <StatusIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">{children}</div>
    </div>
  );
}

export function AlertTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4 className={cn("font-semibold leading-snug", className)} {...props}>
      {children}
    </h4>
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm opacity-95", className)} {...props} />;
}
