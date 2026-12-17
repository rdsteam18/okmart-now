"use client";

import * as React from "react";
import Link from "next/link";
import { Alert, AlertDescription, Badge, Button, MapPin, cn } from "@okmart/ui";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import type {
  CheckoutAddress,
  ServiceabilityOutcome,
} from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";
import { AddressForm } from "./address-form";

interface AddressSectionProps {
  serviceability: ServiceabilityOutcome;
  isDemoMode: boolean;
}

export function AddressSection({
  serviceability,
  isDemoMode,
}: AddressSectionProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const savedDemoAddresses = useStorefrontStore((s) => s.savedDemoAddresses);
  const defaultAddressId = useStorefrontStore((s) => s.defaultAddressId);
  const checkoutAddress = useStorefrontStore((s) => s.checkoutAddress);
  const isDemoAuthenticated = useStorefrontStore((s) => s.isDemoAuthenticated);
  const saveDemoAddress = useStorefrontStore((s) => s.saveDemoAddress);
  const deleteDemoAddress = useStorefrontStore((s) => s.deleteDemoAddress);
  const selectCheckoutAddress = useStorefrontStore(
    (s) => s.selectCheckoutAddress,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [editingAddress, setEditingAddress] =
    React.useState<CheckoutAddress | null>(null);
  const [showForm, setShowForm] = React.useState(() => !checkoutAddress);

  return (
    <section
      aria-label={dict.checkout.addressHeading}
      className="space-y-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin
            className="h-4 w-4 text-[var(--okmart-primary)]"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-[var(--okmart-fg)]">
            {dict.checkout.addressHeading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDemoAuthenticated ? (
            <Button asChild variant="ghost" size="sm" className="min-h-10">
              <Link href="/account/addresses">
                {dict.account.navItems.addresses}
              </Link>
            </Button>
          ) : null}
          {!showForm ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingAddress(null);
                setShowForm(true);
              }}
              className="min-h-10"
            >
              {dict.checkout.addNewAddress}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Saved in-memory session addresses synchronized with Account Address Book */}
      {savedDemoAddresses.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--okmart-muted-fg)]">
            {dict.checkout.savedAddressesLabel}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {savedDemoAddresses.map((addr) => {
              const selected = checkoutAddress?.id === addr.id;
              const isDefault = defaultAddressId === addr.id;
              return (
                <div
                  key={addr.id}
                  className={cn(
                    "flex flex-col justify-between gap-2 rounded-[var(--okmart-radius)] border p-3 text-xs",
                    selected
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)]/60"
                      : "border-[var(--okmart-border)] bg-[var(--okmart-bg)]",
                  )}
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-bold text-[var(--okmart-fg)]">
                        {addr.recipientName}
                      </span>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline">
                          {dict.checkout.addressLabels[addr.label]}
                        </Badge>
                        {isDefault ? (
                          <Badge variant="default">
                            {dict.account.defaultBadge}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                    <p className="text-[var(--okmart-muted-fg)]">
                      {addr.houseFlat}, {addr.streetArea}, {addr.city},{" "}
                      {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-[var(--okmart-muted-fg)] tabular-nums">
                      {addr.mobile}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {!selected ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          selectCheckoutAddress(addr);
                          setShowForm(false);
                        }}
                        className="h-8 text-xs"
                      >
                        {dict.checkout.selectSavedAddress}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingAddress(addr);
                        setShowForm(true);
                      }}
                      className="h-8 text-xs"
                    >
                      {dict.checkout.editAddress}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteDemoAddress(addr.id)}
                      className="h-8 text-xs text-[var(--okmart-error)]"
                    >
                      {dict.account.deleteAddressButton}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {showForm ? (
        <AddressForm
          key={editingAddress?.id ?? "new"}
          initialAddress={editingAddress}
          isDemoMode={isDemoMode}
          showMakeDefaultOption={isDemoAuthenticated}
          defaultMakeDefault={!defaultAddressId}
          onSave={(addr, makeDefault) => {
            saveDemoAddress(addr, makeDefault);
            setEditingAddress(null);
            setShowForm(false);
          }}
          onCancel={
            savedDemoAddresses.length > 0 ? () => setShowForm(false) : undefined
          }
        />
      ) : null}

      {/* Dynamic pincode serviceability check — never assumed merely because saved */}
      {checkoutAddress ? (
        <Alert variant={serviceability.serviceable ? "success" : "warning"}>
          <AlertDescription className="text-xs">
            <strong>{dict.checkout.serviceabilityHeading}: </strong>
            {serviceability.status === "serviceable_demo" && serviceability.zone
              ? `${getLocalizedText(serviceability.zone.label, locale)} — ${
                  locale === "hi"
                    ? "डेमो ज़ोन सत्यापन सफल (वास्तविक सेवा जांच B4 में)।"
                    : "Sample pincode zone matched (live backend serviceability connects in B4)."
                }`
              : serviceability.status === "minimum_order_not_met"
                ? locale === "hi"
                  ? `न्यूनतम ऑर्डर सीमा (${formatInrFromPaise(serviceability.minOrderPaise)}) के लिए ${formatInrFromPaise(serviceability.shortfallPaise)} और जोड़ें।`
                  : `Minimum zone order is ${formatInrFromPaise(serviceability.minOrderPaise)} (add ${formatInrFromPaise(serviceability.shortfallPaise)} more).`
                : locale === "hi"
                  ? `पिनकोड ${checkoutAddress.pincode} वर्तमान डेमो डिलीवरी ज़ोन में नहीं है या सेवा उपलब्ध नहीं है।`
                  : `Pincode ${checkoutAddress.pincode} is unsupported or unavailable for delivery (${serviceability.status}).`}
          </AlertDescription>
        </Alert>
      ) : null}
    </section>
  );
}
