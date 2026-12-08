import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateDailyProductCredit,
  calculatePendingProductCredit,
} from "./product-payouts";

test("credits the daily return together with unpaid legacy accrual", () => {
  assert.equal(
    calculateDailyProductCredit({
      pendingReturns: 700,
      dailyReturn: 350,
      totalReturn: 35_000,
      alreadyCredited: 0,
    }),
    1_050,
  );
});

test("caps a daily credit at the remaining product return", () => {
  assert.equal(
    calculateDailyProductCredit({
      pendingReturns: 0,
      dailyReturn: 350,
      totalReturn: 35_000,
      alreadyCredited: 34_900,
    }),
    100,
  );
});

test("the final 24-hour credit settles the configured total without a second payout", () => {
  assert.equal(
    calculateDailyProductCredit({
      pendingReturns: 0,
      dailyReturn: 350,
      totalReturn: 35_000,
      alreadyCredited: 34_600,
      isFinalCycle: true,
    }),
    400,
  );
});

test("releases pending legacy gains once without adding a new daily cycle", () => {
  assert.equal(
    calculatePendingProductCredit({
      pendingReturns: 35_000,
      totalReturn: 35_000,
      alreadyCredited: 0,
    }),
    35_000,
  );
  assert.equal(
    calculatePendingProductCredit({
      pendingReturns: 35_000,
      totalReturn: 35_000,
      alreadyCredited: 35_000,
    }),
    0,
  );
});
