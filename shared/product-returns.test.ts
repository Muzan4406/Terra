import assert from "node:assert/strict";
import test from "node:test";
import { VIP_PRODUCTS } from "./schema";
import { hasConsistentProductReturns } from "./product-returns";

test("all six default VIP products pay their configured daily return for every cycle", () => {
  for (const product of VIP_PRODUCTS) {
    assert.equal(
      hasConsistentProductReturns(product),
      true,
      `${product.name} must have totalReturn = dailyReturn × duration`,
    );
  }
});

test("rejects product terms whose announced total differs from daily return times duration", () => {
  assert.equal(
    hasConsistentProductReturns({
      dailyReturn: 350,
      duration: 100,
      totalReturn: 34_999,
    }),
    false,
  );
});
