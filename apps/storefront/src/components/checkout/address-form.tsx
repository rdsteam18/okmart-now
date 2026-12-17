"use client";

import * as React from "react";
import { Button, Checkbox, Input, Label, cn } from "@okmart/ui";
import { validateDeliveryAddress } from "@/lib/checkout/serviceability";
import type { AddressLabelType, CheckoutAddress } from "@/lib/checkout/types";
import { DEMO_SYNTHETIC_ADDRESS_PRESET } from "@/lib/data/demo-checkout";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

export type AddressDraft = Omit<CheckoutAddress, "id">;

export const EMPTY_ADDRESS_DRAFT: AddressDraft = {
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

export function toAddressDraft(addr?: CheckoutAddress | null): AddressDraft {
  if (!addr) return EMPTY_ADDRESS_DRAFT;
  return {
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
    pinConfirmed: addr.pinConfirmed ?? false,
  };
}

interface AddressFormProps {
  initialAddress?: CheckoutAddress | null;
  isDemoMode: boolean;
  showMakeDefaultOption?: boolean;
  defaultMakeDefault?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  onSave: (draft: CheckoutAddress, makeDefault: boolean) => void;
  onCancel?: () => void;
}

export function AddressForm({
  initialAddress,
  isDemoMode,
  showMakeDefaultOption = false,
  defaultMakeDefault = false,
  submitLabel,
  cancelLabel,
  onSave,
  onCancel,
}: AddressFormProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const [draft, setDraft] = React.useState<AddressDraft>(() =>
    toAddressDraft(initialAddress),
  );
  const [makeDefault, setMakeDefault] = React.useState(defaultMakeDefault);
  const [validationError, setValidationError] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDeliveryAddress(draft);
    if (!check.valid) {
      setValidationError(true);
      return;
    }

    setValidationError(false);
    const id = initialAddress?.id ?? `addr-${Date.now()}`;
    onSave(
      {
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
      },
      makeDefault,
    );
  };

  const applySyntheticPreset = () => {
    setValidationError(false);
    setDraft(toAddressDraft(DEMO_SYNTHETIC_ADDRESS_PRESET));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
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
            className="min-h-11"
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
              setDraft((p) => ({
                ...p,
                mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
              }));
            }}
            className="min-h-11"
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
            className="min-h-11"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="addr-building">{dict.checkout.buildingSociety}</Label>
          <Input
            id="addr-building"
            value={draft.buildingSociety}
            onChange={(e) =>
              setDraft((p) => ({ ...p, buildingSociety: e.target.value }))
            }
            className="min-h-11"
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
            className="min-h-11"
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
            className="min-h-11"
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
            className="min-h-11"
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
              className="min-h-11"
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
                setDraft((p) => ({
                  ...p,
                  pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                }));
              }}
              className="min-h-11"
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

      {showMakeDefaultOption ? (
        <div className="flex items-center gap-2 pt-1">
          <Checkbox
            id="addr-make-default"
            checked={makeDefault}
            onCheckedChange={(checked) => setMakeDefault(Boolean(checked))}
          />
          <Label
            htmlFor="addr-make-default"
            className="cursor-pointer text-xs font-medium"
          >
            {dict.account.setDefaultButton}
          </Label>
        </div>
      ) : null}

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
          {submitLabel ?? dict.checkout.saveAddress}
        </Button>
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="min-h-11"
          >
            {cancelLabel ?? dict.location.close}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
