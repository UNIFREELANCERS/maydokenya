export type StorefrontProductId = string | number;

export type CartItem = {
  productId: StorefrontProductId;
  quantity: number;
};

export type StorefrontState = {
  cartItems: CartItem[];
  wishlistProductIds: StorefrontProductId[];
};

export type StorefrontAction =
  | { type: "restore"; state: StorefrontState }
  | { type: "add-to-cart"; productId: StorefrontProductId }
  | { type: "set-cart-quantity"; productId: StorefrontProductId; quantity: number }
  | { type: "remove-from-cart"; productId: StorefrontProductId }
  | { type: "toggle-wishlist"; productId: StorefrontProductId };

export const emptyStorefrontState: StorefrontState = {
  cartItems: [],
  wishlistProductIds: [],
};

export function storefrontReducer(
  state: StorefrontState,
  action: StorefrontAction,
): StorefrontState {
  switch (action.type) {
    case "restore":
      return action.state;
    case "add-to-cart": {
      const currentItem = state.cartItems.find(
        (item) => item.productId === action.productId,
      );

      if (!currentItem) {
        return {
          ...state,
          cartItems: [...state.cartItems, { productId: action.productId, quantity: 1 }],
        };
      }

      return {
        ...state,
        cartItems: state.cartItems.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: Math.min(item.quantity + 1, 99) }
            : item,
        ),
      };
    }
    case "set-cart-quantity":
      if (action.quantity <= 0) {
        return {
          ...state,
          cartItems: state.cartItems.filter(
            (item) => item.productId !== action.productId,
          ),
        };
      }

      return {
        ...state,
        cartItems: state.cartItems.map((item) =>
          item.productId === action.productId
            ? {
                ...item,
                quantity: Math.min(
                  Math.max(Number.isFinite(action.quantity) ? Math.floor(action.quantity) : 1, 1),
                  99,
                ),
              }
            : item,
        ),
      };
    case "remove-from-cart":
      return {
        ...state,
        cartItems: state.cartItems.filter(
          (item) => item.productId !== action.productId,
        ),
      };
    case "toggle-wishlist":
      return {
        ...state,
        wishlistProductIds: state.wishlistProductIds.includes(action.productId)
          ? state.wishlistProductIds.filter((id) => id !== action.productId)
          : [...state.wishlistProductIds, action.productId],
      };
  }
}
