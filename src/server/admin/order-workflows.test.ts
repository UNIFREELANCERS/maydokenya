import assert from "node:assert/strict";
import test from "node:test";
import {
  aggregateReturnQuantities,
  canTransitionOrderStatus,
  validateReturnQuantities,
} from "./order-workflows";

test("order status transitions allow forward progress and idempotent updates only", () => {
  assert.equal(canTransitionOrderStatus("CONFIRMED", "PROCESSING"), true);
  assert.equal(canTransitionOrderStatus("PROCESSING", "PROCESSING"), true);
  assert.equal(canTransitionOrderStatus("DELIVERED", "PROCESSING"), false);
  assert.equal(canTransitionOrderStatus("REFUNDED", "CANCELLED"), false);
});

test("return validation aggregates duplicate lines and caps against purchased and active quantities", () => {
  const requested = aggregateReturnQuantities([
    { orderItemId: "item-1", quantity: 1 },
    { orderItemId: "item-1", quantity: 2 },
  ]);
  const purchased = new Map([["item-1", 5]]);
  const alreadyRequested = new Map([["item-1", 1]]);

  assert.equal(validateReturnQuantities(requested, purchased, alreadyRequested), null);
  assert.equal(
    validateReturnQuantities(new Map([["item-2", 1]]), purchased, alreadyRequested),
    "item-not-in-order",
  );
  assert.equal(
    validateReturnQuantities(new Map([["item-1", 5]]), purchased, alreadyRequested),
    "quantity-exceeded",
  );
});
