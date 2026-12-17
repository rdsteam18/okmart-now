import * as React from "react";
import { AlertCircle, PackageOpen } from "lucide-react";
import { cn } from "../lib/utils";
import { Spinner } from "./spinner";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <section
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--okmart-radius)] border border-dashed border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--okmart-muted)] text-[var(--okmart-muted-fg)]">
        {icon ?? <PackageOpen className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-semibold text-[var(--okmart-fg)]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-[var(--okmart-muted-fg)]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}

export interface ErrorStateProps {
  title?: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--okmart-radius)] border border-[var(--okmart-error-border)] bg-[var(--okmart-error-soft)] px-6 py-8 text-center text-[var(--okmart-error-soft-fg)]",
        className,
      )}
    >
      <AlertCircle className="mb-3 h-6 w-6 shrink-0" aria-hidden="true" />
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm opacity-90">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}

export interface LoadingStateProps {
  label?: string;
  description?: string;
  className?: string;
}

export function LoadingState({
  label = "Loading content...",
  description,
  className,
}: LoadingStateProps) {
  return (
    <section
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-6 py-10 text-center",
        className,
      )}
    >
      <Spinner size="lg" label={label} />
      <p className="mt-3 text-sm font-medium text-[var(--okmart-fg)]">
        {label}
      </p>
      {description ? (
        <p className="mt-1 text-xs text-[var(--okmart-muted-fg)]">
          {description}
        </p>
      ) : null}
    </section>
  );
}
