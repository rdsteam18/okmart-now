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
} from "@okmart/ui";
import { CartContents } from "@/components/shell/cart-contents";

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
          <CartContents
            emptyAction={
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
