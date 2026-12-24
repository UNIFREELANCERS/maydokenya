import assert from "node:assert/strict";
import test from "node:test";
import {
  emptyStorefrontState,
  storefrontReducer,
  type StorefrontState,
} from "./storefront-state";

test("adds products to cart and increments existing quantities", () => {
  const withOne = storefrontReducer(emptyStorefrontState, {
    type: "add-to-cart",
    productId: 1,
  });
  const withTwo = storefrontReducer(withOne, {
    type: "add-to-cart",
    productId: 1,
  });

  assert.deepEqual(withTwo.cartItems, [{ productId: 1, quantity: 2 }]);
});

test("caps cart quantities and removes items at zero", () => {
  const initial: StorefrontState = {
    cartItems: [{ productId: 1, quantity: 2 }],
    wishlistProductIds: [],
  };
  const capped = storefrontReducer(initial, {
    type: "set-cart-quantity",
    productId: 1,
    quantity: 120,
  });
  const removed = storefrontReducer(capped, {
    type: "set-cart-quantity",
    productId: 1,
    quantity: 0,
  });

  assert.equal(capped.cartItems[0].quantity, 99);
  assert.deepEqual(removed.cartItems, []);
});

test("toggles wishlist membership without duplicating products", () => {
  const added = storefrontReducer(emptyStorefrontState, {
    type: "toggle-wishlist",
    productId: 3,
  });
  const removed = storefrontReducer(added, {
    type: "toggle-wishlist",
    productId: 3,
  });

  assert.deepEqual(added.wishlistProductIds, [3]);
  assert.deepEqual(removed.wishlistProductIds, []);
});
