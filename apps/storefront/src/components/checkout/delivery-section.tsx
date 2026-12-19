"use client";
import { useFeatures } from "@okmart/ui/features";

import {
  Calendar,
  Checkbox,
  Label,
  Store,
  Textarea,
  Truck,
  cn,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type {
  CheckoutMerchantConfig,
  FulfillmentMethod,
  ServiceabilityOutcome,
} from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface DeliverySectionProps {
  config: CheckoutMerchantConfig;
  serviceability: ServiceabilityOutcome;
}

export function DeliverySection({
  config,
  serviceability,
}: DeliverySectionProps) {
  const flags = useFeatures();
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const fulfillmentMethod = useStorefrontStore((s) => s.fulfillmentMethod);
  const selectedSlotId = useStorefrontStore((s) => s.selectedSlotId);
  const deliveryInstructions = useStorefrontStore(
    (s) => s.deliveryInstructions,
  );
  const contactlessDelivery = useStorefrontStore((s) => s.contactlessDelivery);
  const setFulfillmentMethod = useStorefrontStore(
    (s) => s.setFulfillmentMethod,
  );
  const setSelectedSlotId = useStorefrontStore((s) => s.setSelectedSlotId);
  const setDeliveryInstructions = useStorefrontStore(
    (s) => s.setDeliveryInstructions,
  );
  const setContactlessDelivery = useStorefrontStore(
    (s) => s.setContactlessDelivery,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const methods: Array<{
    id: FulfillmentMethod;
    label: string;
    detail: string;
    enabled: boolean;
    Icon: typeof Truck;
  }> = [
    {
      id: "instant",
      label: dict.checkout.instantLabel,
      detail: getLocalizedText(
        config.fulfillmentOptions.instant.estimatedWindow,
        locale,
      ),
      enabled: config.fulfillmentOptions.instant.enabled,
      Icon: Truck,
    },
    {
      id: "scheduled",
      label: dict.checkout.scheduledLabel,
      detail: getLocalizedText(config.operatingHoursLabel, locale),
      enabled: config.fulfillmentOptions.scheduled.enabled,
      Icon: Calendar,
    },
    {
      id: "pickup",
      label: dict.checkout.pickupLabel,
      detail: getLocalizedText(
        config.fulfillmentOptions.pickup.locationLabel,
        locale,
      ),
      enabled:
        config.fulfillmentOptions.pickup.enabled &&
        serviceability.pickupEligible,
      Icon: Store,
    },
  ];

  return (
    <section
      aria-label={dict.checkout.deliveryHeading}
      className="space-y-4 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 shadow-[var(--okmart-shadow-sm)]"
    >
      <div className="space-y-0.5">
        <h2 className="text-base font-bold text-[var(--okmart-fg)]">
          {dict.checkout.deliveryHeading}
        </h2>
        <p className="text-xs text-[var(--okmart-muted-fg)]">
          {getLocalizedText(config.operatingHoursLabel, locale)}
        </p>
      </div>

      <div
        role="group"
        aria-label={dict.checkout.fulfillmentLabel}
        className="grid gap-2 sm:grid-cols-3"
      >
        {methods
          .filter((m) => flags[m.id])
          .map(({ id, label, detail, enabled, Icon }) => {
            const active = fulfillmentMethod === id;
            return (
              <button
                key={id}
                type="button"
                disabled={!enabled}
                aria-pressed={active}
                onClick={() => setFulfillmentMethod(id)}
                className={cn(
                  "flex min-h-16 cursor-pointer flex-col items-start justify-between gap-1 rounded-[var(--okmart-radius)] border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] text-[var(--okmart-accent-fg)]"
                    : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)] hover:border-[var(--okmart-primary)]",
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                <span className="text-[11px] opacity-85">{detail}</span>
              </button>
            );
          })}
      </div>

      {flags.scheduled && fulfillmentMethod === "scheduled" ? (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--okmart-fg)]">
            {dict.checkout.chooseSlotLabel}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {config.fulfillmentOptions.scheduled.slots.map((slot) => {
              const selected = selectedSlotId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.available}
                  aria-pressed={selected}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={cn(
                    "flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-[var(--okmart-radius)] border p-2.5 text-left text-xs disabled:cursor-not-allowed disabled:opacity-50",
                    selected
                      ? "border-[var(--okmart-primary)] bg-[var(--okmart-accent)] font-semibold text-[var(--okmart-accent-fg)]"
                      : "border-[var(--okmart-border)] bg-[var(--okmart-bg)] text-[var(--okmart-fg)]",
                  )}
                >
                  <span className="font-bold">
                    {getLocalizedText(slot.label, locale)}
                  </span>
                  <span>{getLocalizedText(slot.windowText, locale)}</span>
                  {slot.remainingCapacityLabel ? (
                    <span className="text-[10px] opacity-75">
                      {getLocalizedText(slot.remainingCapacityLabel, locale)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {flags.pickup && fulfillmentMethod === "pickup" ? (
        <p className="rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-bg)] p-3 text-xs text-[var(--okmart-muted-fg)]">
          {getLocalizedText(
            config.fulfillmentOptions.pickup.instructions,
            locale,
          )}
        </p>
      ) : null}

      <div className="space-y-2 border-t border-[var(--okmart-border)] pt-3">
        <Label htmlFor="checkout-delivery-notes">
          {dict.checkout.instructionsLabel}
        </Label>
        <Textarea
          id="checkout-delivery-notes"
          rows={2}
          maxLength={240}
          value={deliveryInstructions}
          onChange={(e) => setDeliveryInstructions(e.target.value)}
          placeholder={dict.checkout.instructionsPlaceholder}
        />

        {config.contactlessDeliveryConfigured &&
        fulfillmentMethod !== "pickup" ? (
          <div className="flex min-h-10 items-center gap-2.5 pt-1">
            <Checkbox
              id="checkout-contactless"
              checked={contactlessDelivery}
              onCheckedChange={(checked) =>
                setContactlessDelivery(checked === true)
              }
            />
            <Label
              htmlFor="checkout-contactless"
              className="cursor-pointer text-xs"
            >
              {dict.checkout.contactlessLabel}
            </Label>
          </div>
        ) : null}
      </div>
    </section>
  );
}
