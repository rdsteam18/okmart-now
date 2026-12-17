const INR_WHOLE = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INR_DECIMAL = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Shared integer-paise to INR formatting helper used across Storefront and Admin.
 */
export function formatInrFromPaise(paise: number): string {
  if (!Number.isFinite(paise) || paise === 0) return "₹0";
  const sign = paise < 0 ? "-" : "";
  const absPaise = Math.round(Math.abs(paise));
  const rupees = absPaise / 100;
  const formatted =
    absPaise % 100 === 0
      ? INR_WHOLE.format(rupees)
      : INR_DECIMAL.format(rupees);
  return `${sign}${formatted}`;
}
