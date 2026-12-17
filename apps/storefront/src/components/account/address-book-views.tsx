"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  MapPin,
  Plus,
  Trash2,
} from "@okmart/ui";
import { AddressForm } from "@/components/checkout/address-form";
import type { AuthMethodConfig } from "@/lib/auth/types";
import { evaluateServiceability } from "@/lib/checkout/serviceability";
import type { CheckoutMerchantConfig } from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AccountShell } from "./account-shell";

interface AddressBookBaseProps {
  authConfig: AuthMethodConfig;
  checkoutConfig: CheckoutMerchantConfig;
  isDemoMode: boolean;
}

export function AddressBookListView({
  authConfig,
  checkoutConfig,
  isDemoMode,
}: AddressBookBaseProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const savedDemoAddresses = useStorefrontStore((s) => s.savedDemoAddresses);
  const defaultAddressId = useStorefrontStore((s) => s.defaultAddressId);
  const setDefaultDemoAddress = useStorefrontStore(
    (s) => s.setDefaultDemoAddress,
  );
  const deleteDemoAddress = useStorefrontStore((s) => s.deleteDemoAddress);

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(
    null,
  );

  return (
    <AccountShell
      title={dict.account.addressesTitle}
      subtitle={dict.account.addressesSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <div className="flex justify-end">
        <Button asChild variant="primary" size="sm" className="min-h-11">
          <Link href="/account/addresses/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {dict.account.addAddressButton}
          </Link>
        </Button>
      </div>

      {savedDemoAddresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
          title={dict.account.emptyAddressesTitle}
          description={dict.account.emptyAddressesDesc}
          action={
            <Button asChild variant="primary" className="min-h-11">
              <Link href="/account/addresses/new">
                {dict.account.addAddressButton}
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {savedDemoAddresses.map((addr) => {
            const isDefault = addr.id === defaultAddressId;
            const check = evaluateServiceability({
              pincode: addr.pincode,
              fulfillmentMethod: "instant",
              subtotalPaise: 50000,
              config: checkoutConfig,
            });
            return (
              <Card key={addr.id}>
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[var(--okmart-fg)]">
                        {addr.recipientName}
                      </span>
                      <Badge variant="outline">
                        {dict.checkout.addressLabels[addr.label]}
                      </Badge>
                      {isDefault ? (
                        <Badge variant="default">
                          {dict.account.defaultBadge}
                        </Badge>
                      ) : null}
                      <Badge
                        variant={check.serviceable ? "secondary" : "outline"}
                      >
                        {check.serviceable
                          ? dict.account.serviceableLabel
                          : dict.account.notServiceableLabel}
                      </Badge>
                    </div>
                    <p className="text-[var(--okmart-muted-fg)]">
                      {addr.houseFlat}
                      {addr.buildingSociety
                        ? `, ${addr.buildingSociety}`
                        : ""}, {addr.streetArea}, {addr.city}, {addr.state} –{" "}
                      {addr.pincode}
                    </p>
                    <p className="text-[var(--okmart-muted-fg)] tabular-nums">
                      {addr.mobile}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isDefault ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDefaultDemoAddress(addr.id)}
                        className="min-h-10 text-xs"
                      >
                        {dict.account.setDefaultButton}
                      </Button>
                    ) : null}
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="min-h-10 text-xs"
                    >
                      <Link
                        href={`/account/addresses/${encodeURIComponent(addr.id)}`}
                      >
                        {dict.account.editAddressButton}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDeleteId(addr.id)}
                      className="min-h-10 text-xs text-[var(--okmart-error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {dict.account.deleteAddressButton}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.account.deleteConfirmTitle}</DialogTitle>
            <DialogDescription>
              {dict.account.deleteConfirmDesc}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteId(null)}
              className="min-h-11"
            >
              {dict.account.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (pendingDeleteId) {
                  deleteDemoAddress(pendingDeleteId);
                }
                setPendingDeleteId(null);
              }}
              className="min-h-11"
            >
              {dict.account.confirmDeleteButton}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AccountShell>
  );
}

export function AddressCreateView({
  authConfig,
  isDemoMode,
}: Omit<AddressBookBaseProps, "checkoutConfig">) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const saveDemoAddress = useStorefrontStore((s) => s.saveDemoAddress);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  return (
    <AccountShell
      title={dict.account.addAddressButton}
      subtitle={dict.account.addressesSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      <Card>
        <CardContent className="p-4 sm:p-5">
          <AddressForm
            isDemoMode={isDemoMode}
            showMakeDefaultOption
            defaultMakeDefault
            cancelLabel={dict.account.cancelButton}
            onSave={(addr, makeDefault) => {
              saveDemoAddress(addr, makeDefault);
              router.push("/account/addresses");
            }}
            onCancel={() => router.push("/account/addresses")}
          />
        </CardContent>
      </Card>
    </AccountShell>
  );
}

export function AddressEditView({
  authConfig,
  isDemoMode,
  addressId,
}: Omit<AddressBookBaseProps, "checkoutConfig"> & { addressId: string }) {
  const router = useRouter();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const savedDemoAddresses = useStorefrontStore((s) => s.savedDemoAddresses);
  const defaultAddressId = useStorefrontStore((s) => s.defaultAddressId);
  const saveDemoAddress = useStorefrontStore((s) => s.saveDemoAddress);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const target = savedDemoAddresses.find((a) => a.id === addressId);

  return (
    <AccountShell
      title={dict.account.editAddressButton}
      subtitle={dict.account.addressesSubtitle}
      authConfig={authConfig}
      isDemoMode={isDemoMode}
    >
      {!target ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
          title={dict.account.addressNotFoundTitle}
          description={dict.account.addressNotFoundDesc}
          action={
            <Button asChild variant="primary" className="min-h-11">
              <Link href="/account/addresses">
                {dict.account.addressesTitle}
              </Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardContent className="p-4 sm:p-5">
            <AddressForm
              initialAddress={target}
              isDemoMode={isDemoMode}
              showMakeDefaultOption
              defaultMakeDefault={defaultAddressId === target.id}
              cancelLabel={dict.account.cancelButton}
              onSave={(addr, makeDefault) => {
                saveDemoAddress(addr, makeDefault);
                router.push("/account/addresses");
              }}
              onCancel={() => router.push("/account/addresses")}
            />
          </CardContent>
        </Card>
      )}
    </AccountShell>
  );
}
