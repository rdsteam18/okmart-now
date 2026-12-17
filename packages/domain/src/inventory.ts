export function computeAvailableStock(
  stockOnHand: number,
  stockReserved: number,
): number {
  if (!Number.isFinite(stockOnHand) || !Number.isFinite(stockReserved)) {
    return 0;
  }
  return Math.max(
    0,
    Math.floor(stockOnHand) - Math.max(0, Math.floor(stockReserved)),
  );
}

export function computeKhataAvailablePaise(
  creditLimitPaise: number,
  outstandingPaise: number,
): number {
  if (
    !Number.isFinite(creditLimitPaise) ||
    !Number.isFinite(outstandingPaise)
  ) {
    return 0;
  }
  return Math.max(
    0,
    Math.round(creditLimitPaise) - Math.max(0, Math.round(outstandingPaise)),
  );
}
