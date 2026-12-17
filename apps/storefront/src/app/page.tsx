import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Separator,
  ThemeToggle,
} from "@okmart/ui";

export default function StorefrontHomePage() {
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>OKmart Now</Badge>
              <Badge variant="secondary">Customer Storefront</Badge>
            </div>
            <ThemeToggle variant="compact" />
          </div>
          <CardTitle className="text-2xl sm:text-3xl">
            Grocery commerce platform
          </CardTitle>
          <CardDescription>Development foundation ready</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-[var(--okmart-muted-fg)]">
            Shared Modern Emerald design tokens, bundled typography, and
            accessible primitives are active from{" "}
            <code className="rounded bg-[var(--okmart-muted)] px-1.5 py-0.5 text-xs text-[var(--okmart-fg)]">
              @okmart/ui
            </code>
            .
          </p>
          {isDev ? (
            <div className="pt-1">
              <Button asChild variant="outline">
                <Link href="/dev-preview">Open Component Preview (Dev)</Link>
              </Button>
            </div>
          ) : null}
        </CardContent>

        <Separator />

        <CardFooter className="pt-4 text-xs text-[var(--okmart-muted-fg)]">
          DJP TECH · Port 3000
        </CardFooter>
      </Card>
    </main>
  );
}
