"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  EmptyState,
  Label,
  Minus,
  Plus,
  RotateCcw,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ShoppingCart,
  Trash2,
} from "@okmart/ui";
import {
  FALLBACK_PRODUCT_IMAGE,
  calculateWeightedEstimatedPricePaise,
  formatInrFromPaise,
  formatWeightLabel,
  getLocalizedText,
  sanitizeImageSrc,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import { isLineOrderable } from "@/lib/checkout/pricing";
import type {
  ResolvedCartLine,
  SubstitutionPreference,
} from "@/lib/checkout/types";
import { getStorefrontDictionary } from "@/lib/i18n/dictionary";
import { useStorefrontStore } from "@/lib/state/storefront-store";

interface CartItemsListProps {
  lines: ResolvedCartLine[];
  productsById?: Record<string, Product>;
  compact?: boolean;
  emptyAction?: React.ReactNode;
}

export function CartItemsList({
  lines,
  productsById = {},
  compact = false,
  emptyAction,
}: CartItemsListProps) {
  const hydrated = useStorefrontStore((s) => s.hydrated);
  const language = useStorefrontStore((s) => s.language);
  const outOfStockAcknowledged = useStorefrontStore(
    (s) => s.outOfStockAcknowledged,
  );
  const incrementCartItem = useStorefrontStore((s) => s.incrementCartItem);
  const decrementCartItem = useStorefrontStore((s) => s.decrementCartItem);
  const updateCartItemWeight = useStorefrontStore(
    (s) => s.updateCartItemWeight,
  );
  const removeCartItem = useStorefrontStore((s) => s.removeCartItem);
  const clearDemoCart = useStorefrontStore((s) => s.clearDemoCart);
  const setItemSubstitution = useStorefrontStore((s) => s.setItemSubstitution);
  const setOutOfStockAcknowledged = useStorefrontStore(
    (s) => s.setOutOfStockAcknowledged,
  );

  const locale = hydrated ? language : "en";
  const dict = getStorefrontDictionary(locale);

  if (lines.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
        title={dict.cart.emptyTitle}
        description={dict.cart.emptyDescription}
        action={emptyAction}
      />
    );
  }

  const hasUnavailable = lines.some((l) => !isLineOrderable(l));

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <AlertDescription>{dict.cartAdditions.demoNotice}</AlertDescription>
      </Alert>

      <ul className="space-y-3">
        {lines.map((line) => {
          const itemName = getLocalizedText(line.name, locale);
          const orderable = isLineOrderable(line);
          const catalogProduct = productsById[line.productId];
          const catalogVariant = catalogProduct?.variants.find(
            (v) => v.id === line.variantId,
          );
          const weightConfig = catalogProduct?.weightConfig;

          const handleStepWeight = (delta: number) => {
            if (
              !weightConfig ||
              !catalogVariant ||
              typeof line.requestedGrams !== "number"
            ) {
              return;
            }
            const nextGrams = line.requestedGrams + delta;
            if (
              nextGrams < weightConfig.minGrams ||
              nextGrams > weightConfig.maxGrams
            ) {
              return;
            }
            const estPaise = calculateWeightedEstimatedPricePaise(
              catalogVariant.pricing.sellingPricePaise,
              weightConfig.unitGrams,
              nextGrams,
            );
            if (estPaise !== null) {
              updateCartItemWeight(
                line.key,
                nextGrams,
                formatWeightLabel(nextGrams),
                estPaise,
              );
            }
          };

          return (
            <li
              key={line.key}
              className="space-y-2.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-border)] bg-[var(--okmart-surface)] p-3"
            >
              <div className="flex flex-wrap items-start gap-3 sm:flex-nowrap">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--okmart-radius-sm)] bg-[var(--okmart-muted)]">
                  <Image
                    src={sanitizeImageSrc(
                      line.imageSrc,
                      FALLBACK_PRODUCT_IMAGE,
                    )}
                    alt={itemName}
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/product/${line.slug}?variant=${encodeURIComponent(line.variantId)}`}
                    className="block truncate text-sm font-semibold text-[var(--okmart-fg)] hover:text-[var(--okmart-primary)] hover:underline"
                  >
                    {itemName}
                  </Link>

                  <p className="text-xs text-[var(--okmart-muted-fg)] tabular-nums">
                    {line.unitText} ·{" "}
                    {formatInrFromPaise(line.currentUnitPricePaise)}
                  </p>

                  {line.status === "out_of_stock" ||
                  line.status === "unavailable_product" ? (
                    <Badge
                      variant="outline"
                      className="text-[11px] text-[var(--okmart-error)]"
                    >
                      {dict.cartFull.outOfStockWarning}
                    </Badge>
                  ) : line.status === "missing_variant" ? (
                    <Badge
                      variant="outline"
                      className="text-[11px] text-[var(--okmart-error)]"
                    >
                      {dict.cartFull.missingVariantWarning}
                    </Badge>
                  ) : line.status === "price_changed" ? (
                    <Badge variant="secondary" className="text-[11px]">
                      {dict.cartFull.priceChangedNotice}
                    </Badge>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <div
                      role="group"
                      aria-label={`${itemName} quantity`}
                      className="inline-flex min-h-11 items-center rounded-[var(--okmart-radius)] border border-[var(--okmart-primary)] bg-[var(--okmart-primary)] text-[var(--okmart-primary-fg)] sm:min-h-9"
                    >
                      <button
                        type="button"
                        onClick={() => decrementCartItem(line.key)}
                        aria-label={`${dict.product.decreaseQty}: ${itemName}`}
                        className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-l-[var(--okmart-radius)] hover:opacity-85 sm:h-9 sm:w-8"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span
                        aria-live="polite"
                        className="min-w-6 text-center text-xs font-bold tabular-nums"
                      >
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={!orderable}
                        onClick={() => incrementCartItem(line.key)}
                        aria-label={`${dict.product.increaseQty}: ${itemName}`}
                        className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-r-[var(--okmart-radius)] hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-8"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartItem(line.key)}
                      aria-label={`${dict.productDetail.removeFromCart}: ${itemName}`}
                      className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-[var(--okmart-radius-sm)] text-[var(--okmart-muted-fg)] hover:bg-[var(--okmart-muted)] hover:text-[var(--okmart-error)] sm:h-9 sm:w-9"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {orderable ? (
                    <span className="text-xs font-bold text-[var(--okmart-fg)] tabular-nums">
                      {formatInrFromPaise(line.lineSubtotalPaise)}
                    </span>
                  ) : null}
                </div>
              </div>

              {!compact && orderable ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--okmart-border)] pt-2">
                  {line.isWeighted &&
                  weightConfig &&
                  typeof line.requestedGrams === "number" ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[var(--okmart-muted-fg)]">
                        {dict.productDetail.weightedHeading}:
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            line.requestedGrams - weightConfig.stepGrams <
                            weightConfig.minGrams
                          }
                          onClick={() =>
                            handleStepWeight(-weightConfig.stepGrams)
                          }
                          aria-label={`${dict.productDetail.weightedDecrease}: ${itemName}`}
                          className="h-8 px-2 text-xs"
                        >
                          −{weightConfig.stepGrams}g
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            line.requestedGrams + weightConfig.stepGrams >
                            weightConfig.maxGrams
                          }
                          onClick={() =>
                            handleStepWeight(weightConfig.stepGrams)
                          }
                          aria-label={`${dict.productDetail.weightedIncrease}: ${itemName}`}
                          className="h-8 px-2 text-xs"
                        >
                          +{weightConfig.stepGrams}g
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <span />
                  )}

                  <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <Label
                      htmlFor={`sub-${line.key}`}
                      className="text-xs text-[var(--okmart-muted-fg)]"
                    >
                      {dict.cartFull.substitutionLabel}:
                    </Label>
                    <Select
                      value={line.substitution}
                      onValueChange={(val) =>
                        setItemSubstitution(
                          line.key,
                          val as SubstitutionPreference,
                        )
                      }
                    >
                      <SelectTrigger
                        id={`sub-${line.key}`}
                        className="h-9 w-full text-xs sm:w-52"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contact_me">
                          {dict.cartFull.substitutionOptions.contact_me}
                        </SelectItem>
                        <SelectItem value="allow_alternatives">
                          {dict.cartFull.substitutionOptions.allow_alternatives}
                        </SelectItem>
                        <SelectItem value="do_not_substitute">
                          {dict.cartFull.substitutionOptions.do_not_substitute}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {!compact && hasUnavailable ? (
        <div className="flex items-center gap-2.5 rounded-[var(--okmart-radius)] border border-[var(--okmart-warning)]/40 bg-[var(--okmart-surface)] p-3">
          <Checkbox
            id="cart-ack-unavailable"
            checked={outOfStockAcknowledged}
            onCheckedChange={(checked) =>
              setOutOfStockAcknowledged(checked === true)
            }
          />
          <Label
            htmlFor="cart-ack-unavailable"
            className="cursor-pointer text-xs font-medium text-[var(--okmart-fg)]"
          >
            {dict.cartFull.acknowledgeIssuesLabel}
          </Label>
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={clearDemoCart}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.cartAdditions.clearDemoCart}</span>
        </Button>
      </div>
    </div>
  );
}
