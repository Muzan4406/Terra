import assert from "node:assert/strict";
import test from "node:test";
import { VIP_PRODUCTS } from "@shared/schema";
import {
  calculateDailyProductCredit,
  calculatePendingProductCredit,
  getCollectableProductPayoutAmount,
} from "./product-payouts";

test("each default VIP pays its configured daily amount on ordinary and final cycles", () => {
  for (const product of VIP_PRODUCTS) {
    const beforeFinalCycle = product.dailyReturn * (product.duration - 1);
    assert.equal(
      calculateDailyProductCredit({
        pendingReturns: 0,
        dailyReturn: product.dailyReturn,
        totalReturn: product.totalReturn,
        alreadyCredited: 0,
      }),
      product.dailyReturn,
      `${product.name} ordinary daily credit`,
    );
    assert.equal(
      calculateDailyProductCredit({
        pendingReturns: 0,
        dailyReturn: product.dailyReturn,
        totalReturn: product.totalReturn,
        alreadyCredited: beforeFinalCycle,
        isFinalCycle: true,
      }),
      product.dailyReturn,
      `${product.name} final daily credit`,
    );
  }
});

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

test("a daily gain is collectable only after its 24-hour due time", () => {
  const nextPayoutAt = new Date("2026-12-09T10:00:00.000Z");
  const terms = {
    isActive: true,
    nextPayoutAt,
    cyclesCompleted: 0,
    duration: 120,
    pendingReturns: 0,
    dailyReturn: 700,
    totalReturn: 84_000,
    alreadyCredited: 0,
  };

  assert.equal(
    getCollectableProductPayoutAmount({
      ...terms,
      now: new Date("2026-12-09T09:59:59.999Z"),
    }),
    0,
  );
  assert.equal(
    getCollectableProductPayoutAmount({
      ...terms,
      now: new Date("2026-12-09T10:00:00.000Z"),
    }),
    700,
  );
});

test("manual collection uses the remaining total on the final cycle", () => {
  assert.equal(
    getCollectableProductPayoutAmount({
      isActive: true,
      nextPayoutAt: new Date("2026-12-09T10:00:00.000Z"),
      now: new Date("2026-12-10T10:00:00.000Z"),
      cyclesCompleted: 119,
      duration: 120,
      pendingReturns: 0,
      dailyReturn: 700,
      totalReturn: 84_000,
      alreadyCredited: 83_600,
    }),
    400,
  );
});

test("pending gains can be collected manually without starting a new daily cycle", () => {
  assert.equal(
    getCollectableProductPayoutAmount({
      isActive: false,
      nextPayoutAt: new Date("2026-12-11T10:00:00.000Z"),
      now: new Date("2026-12-10T10:00:00.000Z"),
      cyclesCompleted: 120,
      duration: 120,
      pendingReturns: 450,
      dailyReturn: 700,
      totalReturn: 84_000,
      alreadyCredited: 0,
    }),
    450,
  );
});
