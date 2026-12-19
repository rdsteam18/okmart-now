"use client";

import * as React from "react";
import {
  Badge,
  Button,
  ChevronDown,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  LocateFixed,
  MapPin,
  Separator,
  cn,
} from "@okmart/ui";
import type { StorefrontShellConfig } from "@/lib/config/storefront-config";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import {
  isValidIndianPincode,
  useStorefrontStore,
} from "@/lib/state/storefront-store";

interface LocationSelectorProps {
  presets: StorefrontShellConfig["sampleLocationPresets"];
  compact?: boolean;
  className?: string;
}

export function LocationSelector({
  presets,
  compact = false,
  className,
}: LocationSelectorProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const location = useStorefrontStore((s) => s.location);
  const setLocation = useStorefrontStore((s) => s.setLocation);
  const [open, setOpen] = React.useState(false);

  const dict = getStorefrontDictionary(language);
  const [pincodeInput, setPincodeInput] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [geoStatus, setGeoStatus] = React.useState<string | null>(null);

  const activeLocation = hydrated ? location : null;
  const triggerLabel = activeLocation
    ? `${activeLocation.label} (${dict.location.unverifiedBadge})`
    : dict.location.selectPrompt;

  const handlePincodeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = pincodeInput.trim();
    if (!isValidIndianPincode(trimmed)) {
      setErrorMessage(dict.location.invalidPincode);
      return;
    }
    setErrorMessage(null);
    setGeoStatus(null);
    setLocation({
      pincode: trimmed,
      label: `Pincode ${trimmed}`,
      source: "pincode",
      verified: false,
    });
    setPincodeInput("");
    setOpen(false);
  };

  const handleSelectPreset = (preset: { pincode: string; label: string }) => {
    setErrorMessage(null);
    setGeoStatus(null);
    setLocation({
      pincode: preset.pincode,
      label: preset.label,
      source: "preset",
      verified: false,
    });
    setOpen(false);
  };

  const handleDeviceLocation = () => {
    setErrorMessage(null);
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus(dict.location.geolocationUnsupported);
      return;
    }
    // Permission foundation only: never stores precise coordinates or calls external maps.
    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoStatus(dict.location.geolocationUnverifiedNote);
        setLocation({
          pincode: "000000",
          label: "Device location",
          source: "browser",
          verified: false,
        });
      },
      () => {
        setGeoStatus(dict.location.geolocationDenied);
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 60_000 },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`${dict.location.buttonPrefix}: ${triggerLabel}`}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-2.5 text-left text-xs font-medium text-[var(--okmart-fg)] shadow-[var(--okmart-shadow-sm)] transition-colors hover:bg-[var(--okmart-muted)] sm:px-3 sm:text-sm",
            compact ? "max-w-[132px]" : "max-w-[230px]",
            className,
          )}
        >
          <MapPin
            className="h-4 w-4 shrink-0 text-[var(--okmart-primary)]"
            aria-hidden="true"
          />
          <span className="truncate">
            {activeLocation
              ? activeLocation.label
              : compact
                ? language === "hi"
                  ? "पता"
                  : "Area"
                : dict.location.selectPrompt}
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 text-[var(--okmart-muted-fg)]"
            aria-hidden="true"
          />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dict.location.dialogTitle}</DialogTitle>
          <DialogDescription>
            {dict.location.dialogDescription}
          </DialogDescription>
        </DialogHeader>

        {activeLocation ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--okmart-radius-sm)] border border-[var(--okmart-border)] bg-[var(--okmart-muted)] px-3 py-2.5 text-sm">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--okmart-muted-fg)]">
                {dict.location.currentSelectionLabel}:
              </span>
              <span className="font-semibold">{activeLocation.label}</span>
              <Badge variant="warning">{dict.location.unverifiedBadge}</Badge>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setLocation(null);
                setGeoStatus(null);
                setErrorMessage(null);
              }}
            >
              {dict.location.clearLocation}
            </Button>
          </div>
        ) : null}

        <form onSubmit={handlePincodeSubmit} className="space-y-2">
          <Label htmlFor="delivery-pincode-input">
            {dict.location.pincodeLabel}
          </Label>
          <div className="flex gap-2">
            <Input
              id="delivery-pincode-input"
              inputMode="numeric"
              maxLength={6}
              value={pincodeInput}
              onChange={(e) => {
                setPincodeInput(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={dict.location.pincodePlaceholder}
              aria-invalid={errorMessage ? true : undefined}
              aria-describedby={
                errorMessage ? "delivery-pincode-error" : undefined
              }
            />
            <Button type="submit">{dict.location.applyPincode}</Button>
          </div>
          {errorMessage ? (
            <p
              id="delivery-pincode-error"
              role="alert"
              className="text-xs font-medium text-[var(--okmart-error)]"
            >
              {errorMessage}
            </p>
          ) : null}
        </form>

        <Separator />

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--okmart-muted-fg)]">
            {dict.location.sampleAreasLabel}
          </p>
          <div className="grid gap-2 sm:grid-cols-1">
            {presets.map((preset) => (
              <Button
                key={preset.pincode}
                type="button"
                variant="outline"
                size="sm"
                className="justify-between"
                onClick={() => handleSelectPreset(preset)}
              >
                <span>{preset.label}</span>
                <Badge variant="outline">{dict.location.unverifiedBadge}</Badge>
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={handleDeviceLocation}
          >
            <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{dict.location.useDeviceLocation}</span>
          </Button>
          {geoStatus ? (
            <p
              role="status"
              aria-live="polite"
              className="text-xs text-[var(--okmart-muted-fg)]"
            >
              {geoStatus}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{dict.location.close}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
