export const PRODUCT_RETURN_TERMS_ERROR =
  "Le total annoncé doit être égal au gain quotidien multiplié par la durée.";

export function hasConsistentProductReturns({
  dailyReturn,
  duration,
  totalReturn,
}: {
  dailyReturn: number;
  duration: number;
  totalReturn: number;
}) {
  const expectedTotal = dailyReturn * duration;
  return Number.isSafeInteger(dailyReturn) &&
    dailyReturn > 0 &&
    Number.isSafeInteger(duration) &&
    duration > 0 &&
    Number.isSafeInteger(totalReturn) &&
    totalReturn > 0 &&
    Number.isSafeInteger(expectedTotal) &&
    totalReturn === expectedTotal;
}
