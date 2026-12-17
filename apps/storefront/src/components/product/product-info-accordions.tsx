"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  Info,
} from "@okmart/ui";
import { getLocalizedText } from "@/lib/catalog/format";
import type { LocalizedText, ProductDetailsInfo } from "@/lib/catalog/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface ProductInfoAccordionsProps {
  details?: ProductDetailsInfo;
  attributes?: Array<{ label: LocalizedText; value: LocalizedText }>;
}

const INFO_ORDER: Array<keyof ProductDetailsInfo> = [
  "description",
  "ingredients",
  "nutritionSummary",
  "allergens",
  "storageInstructions",
  "manufacturer",
  "countryOfOrigin",
  "shelfLife",
  "returnEligibility",
];

export function ProductInfoAccordions({
  details,
  attributes,
}: ProductInfoAccordionsProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  const visibleSections = INFO_ORDER.flatMap((key) => {
    const text = details?.[key];
    const resolved = getLocalizedText(text, locale);
    if (!resolved) return [];
    return [
      {
        key,
        label: dict.productDetail.infoLabels[key],
        content: resolved,
      },
    ];
  });

  const validAttrs = (attributes ?? []).filter(
    (attr) =>
      getLocalizedText(attr.label, locale).length > 0 &&
      getLocalizedText(attr.value, locale).length > 0,
  );

  if (visibleSections.length === 0 && validAttrs.length === 0) {
    return null;
  }

  return (
    <section aria-label={dict.productDetail.infoHeading} className="space-y-3">
      <h2 className="text-lg font-bold text-[var(--okmart-fg)]">
        {dict.productDetail.infoHeading}
      </h2>

      <Alert variant="info">
        <Info className="h-4 w-4" aria-hidden="true" />
        <AlertDescription>{dict.productDetail.infoDisclaimer}</AlertDescription>
      </Alert>

      {validAttrs.length > 0 ? (
        <dl className="grid grid-cols-1 gap-2 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-4 text-sm sm:grid-cols-2">
          {validAttrs.map((attr, idx) => (
            <div key={idx} className="flex flex-col">
              <dt className="text-xs font-medium text-[var(--okmart-muted-fg)]">
                {getLocalizedText(attr.label, locale)}
              </dt>
              <dd className="font-semibold text-[var(--okmart-fg)]">
                {getLocalizedText(attr.value, locale)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {visibleSections.length > 0 ? (
        <Accordion
          type="multiple"
          defaultValue={[visibleSections[0]!.key]}
          className="rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] px-4"
        >
          {visibleSections.map((sec) => (
            <AccordionItem key={sec.key} value={sec.key}>
              <AccordionTrigger>{sec.label}</AccordionTrigger>
              <AccordionContent>{sec.content}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : null}
    </section>
  );
}
