import type { Metadata } from "next";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ShoppingCart,
} from "@okmart/ui";

export const metadata: Metadata = {
  title: "Cart — OKmart Now",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card>
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Cart Foundation</Badge>
            <Badge variant="secondary">Full Cart in B3.5</Badge>
          </div>
          <CardTitle className="text-2xl">Your Cart</CardTitle>
          <CardDescription>
            Dedicated mobile and full-page cart foundation. Pricing, coupons,
            and checkout arrive in B3.5.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
            title="Your cart is empty"
            description="Browse categories or return home. No placeholder items or totals are generated."
            action={
              <Button asChild variant="primary">
                <Link href="/">Continue shopping</Link>
              </Button>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
