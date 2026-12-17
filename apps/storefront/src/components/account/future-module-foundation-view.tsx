"use client";

import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Button,
  EmptyState,
  Heart,
  ShoppingBag,
  Wallet,
} from "@okmart/ui";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface FutureModuleFoundationViewProps {
  kind: "orders" | "wishlist" | "khata";
  authConfig: AuthMethodConfig;
  isDemoMode: boolean;
}

export function FutureModuleFoundationView({
  kind,
  authConfig,
  isDemoMode,
}: FutureModuleFoundationViewProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const isKhataDisabled = kind === "khata" && !authConfig.khataEnabled;

  const meta =
    kind === "orders"
      ? {
          title: dict.account.navItems.orders,
          desc: dict.account.cards.ordersDesc,
          icon: <ShoppingBag className="h-5 w-5" aria-hidden="true" />,
        }
      : kind === "wishlist"
        ? {
            title: dict.account.navItems.wishlist,
            desc: dict.account.cards.wishlistDesc,
            icon: <Heart className="h-5 w-5" aria-hidden="true" />,
          }
        : {
            title: dict.account.navItems.khata,
            desc: dict.account.cards.khataDesc,
            icon: <Wallet className="h-5 w-5" aria-hidden="true" />,
          };

  return (
    <AccountShell
      title={meta.title}
      subtitle={meta.desc}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {isKhataDisabled ? (
        <Alert variant="warning">
          <AlertDescription>{dict.auth.unavailableDesc}</AlertDescription>
        </Alert>
      ) : (
        <EmptyState
          icon={meta.icon}
          title={meta.title}
          description={`${meta.desc} ${dict.account.futurePhaseB37Note}`}
          action={
            <Button asChild variant="outline" className="min-h-11">
              <Link href="/account">{dict.account.backToAccount}</Link>
            </Button>
          }
        />
      )}
    </AccountShell>
  );
}
