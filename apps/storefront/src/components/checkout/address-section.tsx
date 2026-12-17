"use client";

import * as React from "react";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Input,
  Label,
  MapPin,
  cn,
} from "@okmart/ui";
import { formatInrFromPaise, getLocalizedText } from "@/lib/catalog/format";
import { validateDeliveryAddress } from "@/lib/checkout/serviceability";
import type {
  AddressLabelType,
  CheckoutAddress,
  ServiceabilityOutcome,
} from "@/lib/checkout/types";
import { DEMO_SYNTHETIC_ADDRESS_PRESET } from "@/lib/data/demo-checkout";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface AddressSectionProps {
  serviceability: ServiceabilityOutcome;
  isDemoMode: boolean;
}

const EMPTY_DRAFT: Omit<CheckoutAddress, "id"> = {
  recipientName: "",
  mobile: "",
  houseFlat: "",
  buildingSociety: "",
  streetArea: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  label: "home",
  pinConfirmed: false,
};

export function AddressSection({
  serviceability,
  isDemoMode,
}: AddressSectionProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const savedDemoAddresses = useStorefrontStore((s) => s.savedDemoAddresses);
  const checkoutAddress = useStorefrontStore((s) => s.checkoutAddress);
  const saveDemoAddress = useStorefrontStore((s) => s.saveDemoAddress);
  const selectCheckoutAddress = useStorefrontStore(
    (s) => s.selectCheckoutAddress,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [showForm, setShowForm] = React.useState(() => !checkoutAddress);
  const [draft, setDraft] = React.useState<Omit<CheckoutAddress, "id">>(() =>
    checkoutAddress
      ? {
          recipientName: checkoutAddress.recipientName,
          mobile: checkoutAddress.mobile,
          houseFlat: checkoutAddress.houseFlat,
          buildingSociety: checkoutAddress.buildingSociety ?? "",
          streetArea: checkoutAddress.streetArea,
          landmark: checkoutAddress.landmark ?? "",
          city: checkoutAddress.city,
          state: checkoutAddress.state,
          pincode: checkoutAddress.pincode,
          label: checkoutAddress.label,
          pinConfirmed: checkoutAddress.pinConfirmed,
        }
      : EMPTY_DRAFT,
  );
  const [validationError, setValidationError] = React.useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDeliveryAddress(draft);
    if (!check.valid) {
      setValidationError(true);
      return;
    }

    setValidationError(false);
    const id = editingId ?? `addr-${Date.now()}`;
    saveDemoAddress({
      id,
      recipientName: draft.recipientName.trim(),
      mobile: draft.mobile.replace(/\s+/g, ""),
      houseFlat: draft.houseFlat.trim(),
      buildingSociety: draft.buildingSociety?.trim() || undefined,
      streetArea: draft.streetArea.trim(),
      landmark: draft.landmark?.trim() || undefined,
      city: draft.city.trim(),
      state: draft.state.trim(),
      pincode: draft.pincode.trim(),
      label: draft.label,
      pinConfirmed: draft.pinConfirmed,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const applySyntheticPreset = () => {
    setValidationError(false);
    setDraft({
      recipientName: DEMO_SYNTHETIC_ADDRESS_PRESET.recipientName,
      mobile: DEMO_SYNTHETIC_ADDRESS_PRESET.mobile,
      houseFlat: DEMO_SYNTHETIC_ADDRESS_PRESET.houseFlat,
      buildingSociety: DEMO_SYNTHETIC_ADDRESS_PRESET.buildingSociety ?? "",
      streetArea: DEMO_SYNTHETIC_ADDRESS_PRESET.streetArea,
      landmark: DEMO_SYNTHETIC_ADDRESS_PRESET.landmark ?? "",
      city: DEMO_SYNTHETIC_ADDRESS_PRESET.city,
      state: DEMO_SYNTHETIC_ADDRESS_PRESET.state,
      pincode: DEMO_SYNTHETIC_ADDRESS_PRESET.pincode,
      label: DEMO_SYNTHETIC_ADDRESS_PRESET.label,
      pinConfirmed: false,
    });
  };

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

        {!showForm ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingId(null);
              setDraft(EMPTY_DRAFT);
              setShowForm(true);
            }}
            className="min-h-10"
          >
            {dict.checkout.addNewAddress}
          </Button>
        ) : null}
      </div>

      {/* Saved in-memory session addresses */}
      {savedDemoAddresses.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--okmart-muted-fg)]">
            {dict.checkout.savedAddressesLabel}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {savedDemoAddresses.map((addr) => {
              const selected = checkoutAddress?.id === addr.id;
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--okmart-fg)]">
                        {addr.recipientName}
                      </span>
                      <Badge variant="outline">
                        {dict.checkout.addressLabels[addr.label]}
                      </Badge>
                    </div>
                    <p className="text-[var(--okmart-muted-fg)]">
                      {addr.houseFlat}, {addr.streetArea}, {addr.city},{" "}
                      {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-[var(--okmart-muted-fg)] tabular-nums">
                      {addr.mobile}
                    </p>
                  </div>

                  <div className="flex gap-2">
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
                        {dict.checkout.saveAddress}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingId(addr.id);
                        setDraft({
                          recipientName: addr.recipientName,
                          mobile: addr.mobile,
                          houseFlat: addr.houseFlat,
                          buildingSociety: addr.buildingSociety ?? "",
                          streetArea: addr.streetArea,
                          landmark: addr.landmark ?? "",
                          city: addr.city,
                          state: addr.state,
                          pincode: addr.pincode,
                          label: addr.label,
                          pinConfirmed: addr.pinConfirmed,
                        });
                        setShowForm(true);
                      }}
                      className="h-8 text-xs"
                    >
                      {dict.checkout.editAddress}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {showForm ? (
        <form onSubmit={handleSave} className="space-y-3">
          {isDemoMode ? (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={applySyntheticPreset}
              >
                {dict.checkout.useSyntheticPreset}
              </Button>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="addr-name">{dict.checkout.recipientName}</Label>
              <Input
                id="addr-name"
                value={draft.recipientName}
                onChange={(e) => {
                  setValidationError(false);
                  setDraft((p) => ({ ...p, recipientName: e.target.value }));
                }}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-mobile">{dict.checkout.mobileNumber}</Label>
              <Input
                id="addr-mobile"
                inputMode="numeric"
                maxLength={10}
                value={draft.mobile}
                onChange={(e) => {
                  setValidationError(false);
                  setDraft((p) => ({ ...p, mobile: e.target.value }));
                }}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-house">{dict.checkout.houseFlat}</Label>
              <Input
                id="addr-house"
                value={draft.houseFlat}
                onChange={(e) => {
                  setValidationError(false);
                  setDraft((p) => ({ ...p, houseFlat: e.target.value }));
                }}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-building">
                {dict.checkout.buildingSociety}
              </Label>
              <Input
                id="addr-building"
                value={draft.buildingSociety}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, buildingSociety: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-street">{dict.checkout.streetArea}</Label>
              <Input
                id="addr-street"
                value={draft.streetArea}
                onChange={(e) => {
                  setValidationError(false);
                  setDraft((p) => ({ ...p, streetArea: e.target.value }));
                }}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-landmark">{dict.checkout.landmark}</Label>
              <Input
                id="addr-landmark"
                value={draft.landmark}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, landmark: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr-city">{dict.checkout.city}</Label>
              <Input
                id="addr-city"
                value={draft.city}
                onChange={(e) => {
                  setValidationError(false);
                  setDraft((p) => ({ ...p, city: e.target.value }));
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="addr-state">{dict.checkout.state}</Label>
                <Input
                  id="addr-state"
                  value={draft.state}
                  onChange={(e) => {
                    setValidationError(false);
                    setDraft((p) => ({ ...p, state: e.target.value }));
                  }}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="addr-pincode">{dict.checkout.pincode}</Label>
                <Input
                  id="addr-pincode"
                  inputMode="numeric"
                  maxLength={6}
                  value={draft.pincode}
                  onChange={(e) => {
                    setValidationError(false);
                    setDraft((p) => ({ ...p, pincode: e.target.value }));
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["home", "work", "other"] as AddressLabelType[]).map((lbl) => (
              <button
                key={lbl}
                type="button"
                aria-pressed={draft.label === lbl}
                onClick={() => setDraft((p) => ({ ...p, label: lbl }))}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 text-xs font-semibold",
                  draft.label === lbl
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)]",
                )}
              >
                {dict.checkout.addressLabels[lbl]}
              </button>
            ))}
          </div>

          {validationError ? (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--okmart-error)]"
            >
              {dict.checkout.addressValidationError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" className="min-h-11">
              {dict.checkout.saveAddress}
            </Button>
            {savedDemoAddresses.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="min-h-11"
              >
                {dict.location.close}
              </Button>
            ) : null}
          </div>
        </form>
      ) : null}

      {/* Serviceability status box */}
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
