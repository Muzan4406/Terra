function nonNegativeInteger(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function calculateDailyProductCredit({
  pendingReturns,
  dailyReturn,
  totalReturn,
  alreadyCredited,
  isFinalCycle = false,
}: {
  pendingReturns: number;
  dailyReturn: number;
  totalReturn: number;
  alreadyCredited: number;
  isFinalCycle?: boolean;
}) {
  const remaining = Math.max(
    0,
    nonNegativeInteger(totalReturn) - nonNegativeInteger(alreadyCredited),
  );
  if (isFinalCycle) return remaining;
  const accrued = nonNegativeInteger(pendingReturns) + nonNegativeInteger(dailyReturn);
  return Math.min(accrued, remaining);
}

export function calculatePendingProductCredit({
  pendingReturns,
  totalReturn,
  alreadyCredited,
}: {
  pendingReturns: number;
  totalReturn: number;
  alreadyCredited: number;
}) {
  const pending = nonNegativeInteger(pendingReturns);
  const remaining = Math.max(
    0,
    nonNegativeInteger(totalReturn) - nonNegativeInteger(alreadyCredited),
  );
  return Math.min(pending, remaining);
}
