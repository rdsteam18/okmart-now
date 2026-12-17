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
} from "@okmart/ui";

export default function StorefrontHomePage() {
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>OKmart Now</Badge>
            <Badge variant="secondary">Customer Storefront</Badge>
            <Badge variant="outline">Phase B3.1 Shell</Badge>
          </div>
          <CardTitle className="text-2xl sm:text-3xl">
            Grocery commerce platform
          </CardTitle>
          <CardDescription>Development foundation ready</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--okmart-muted-fg)]">
            Responsive storefront shell, navigation, search entry, unverified
            location selector, empty cart drawer, and English/Hindi language
            foundation are active. Dynamic homepage sections and live product
            catalog will be implemented in B3.2 and B3.3.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild variant="primary">
              <Link href="/categories">Explore Categories</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/offers">View Offers</Link>
            </Button>
            {isDev ? (
              <Button asChild variant="ghost">
                <Link href="/dev-preview">Open Component Preview (Dev)</Link>
              </Button>
            ) : null}
          </div>
        </CardContent>

        <Separator />

        <CardFooter className="pt-4 text-xs text-[var(--okmart-muted-fg)]">
          DJP TECH · Storefront Shell
        </CardFooter>
      </Card>
    </div>
  );
}
