import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@okmart/ui";

export interface PlaceholderPageProps {
  title: string;
  description: string;
  plannedPhase: string;
  extraNote?: string;
}

export function PlaceholderPage({
  title,
  description,
  plannedPhase,
  extraNote,
}: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Development Placeholder</Badge>
            <Badge variant="secondary">{plannedPhase}</Badge>
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            This route is part of the B3.1 storefront navigation foundation and
            does not serve live catalog, checkout, or backend account data yet.
          </p>
          {extraNote ? (
            <p className="rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)] px-3.5 py-2.5 text-sm text-[var(--okmart-fg)]">
              {extraNote}
            </p>
          ) : null}
          <div>
            <Button asChild variant="outline">
              <Link href="/">Back to Storefront Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
