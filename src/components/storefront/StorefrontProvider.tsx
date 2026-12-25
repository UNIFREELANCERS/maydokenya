"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { z } from "zod";
import {
  emptyStorefrontState,
  storefrontReducer,
  type StorefrontAction,
  type StorefrontState,
} from "@/data/storefront-state";
import { useEffect } from "react";

const storageKey = "maydo-storefront-v1";
const storageUnavailable = "\u0000maydo-storage-unavailable";
const emptySnapshot = JSON.stringify(emptyStorefrontState);
const storedStateSchema = z.object({
  cartItems: z.array(
    z.object({
      productId: z.union([z.number().int().positive(), z.string().min(1)]),
      quantity: z.number().int().min(1).max(99),
    }),
  ),
  wishlistProductIds: z.array(z.union([z.number().int().positive(), z.string().min(1)])),
}).superRefine((state, context) => {
  const cartIds = state.cartItems.map((item) => item.productId);
  const wishlistIds = state.wishlistProductIds;

  if (new Set(cartIds).size !== cartIds.length || new Set(wishlistIds).size !== wishlistIds.length) {
    context.addIssue({ code: "custom", message: "Saved products must be unique." });
  }
});

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) listener();
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(storageKey) ?? emptySnapshot;
  } catch {
    return storageUnavailable;
  }
}

function getServerSnapshot(): string {
  return emptySnapshot;
}

function parseSnapshot(snapshot: string): {
  state: StorefrontState;
  error: string | null;
} {
  if (snapshot === storageUnavailable) {
    return {
      state: emptyStorefrontState,
      error: "Your browser blocked saved cart and wishlist access.",
    };
  }

  let storedValue: unknown;
  try {
    storedValue = JSON.parse(snapshot);
  } catch {
    return {
      state: emptyStorefrontState,
      error: "Saved cart data could not be read. New changes will replace it.",
    };
  }

  const result = storedStateSchema.safeParse(storedValue);
  if (!result.success) {
    return {
      state: emptyStorefrontState,
      error: "Saved cart data is invalid. New changes will replace it.",
    };
  }

  return { state: result.data, error: null };
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

type StorefrontContextValue = {
  cartItems: StorefrontState["cartItems"];
  wishlistProductIds: (string | number)[];
  cartCount: number;
  storageError: string | null;
  addToCart: (productId: string | number) => void;
  setCartQuantity: (productId: string | number, quantity: number) => void;
  removeFromCart: (productId: string | number) => void;
  toggleWishlist: (productId: string | number) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [writeError, setWriteError] = useState<string | null>(null);
  const stored = useMemo(() => parseSnapshot(snapshot), [snapshot]);

  useEffect(() => {
    fetch("/api/account/wishlist")
      .then((response) => response.ok ? response.json() : null)
      .then((result: { variantIds?: string[] } | null) => {
        if (!result?.variantIds) return;
        const next = {
          cartItems: stored.state.cartItems,
          wishlistProductIds: result.variantIds,
        };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
          notifyListeners();
        } catch {
          // Keep the current local wishlist if browser storage is unavailable.
        }
      })
      .catch(() => undefined);
  }, [stored]);

  const applyAction = useCallback((action: StorefrontAction) => {
    const current = parseSnapshot(getSnapshot()).state;
    const next = storefrontReducer(current, action);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setWriteError(null);
      notifyListeners();
    } catch {
      setWriteError("Cart and wishlist changes could not be saved in this browser.");
    }
  }, []);

  const addToCart = useCallback((productId: string | number) => {
    applyAction({ type: "add-to-cart", productId });
  }, [applyAction]);

  const setCartQuantity = useCallback((productId: string | number, quantity: number) => {
    applyAction({ type: "set-cart-quantity", productId, quantity });
  }, [applyAction]);

  const removeFromCart = useCallback((productId: string | number) => {
    applyAction({ type: "remove-from-cart", productId });
  }, [applyAction]);

  const toggleWishlist = useCallback((productId: string | number) => {
    applyAction({ type: "toggle-wishlist", productId });
    const current = parseSnapshot(getSnapshot()).state.wishlistProductIds;
    const active = !current.includes(productId);
    if (typeof productId === "string") {
      void fetch("/api/account/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: productId, active }),
      }).catch(() => undefined);
    }
  }, [applyAction]);

  const storageError = writeError ?? stored.error;
  const value = useMemo(
    () => ({
      cartItems: stored.state.cartItems,
      wishlistProductIds: stored.state.wishlistProductIds,
      cartCount: stored.state.cartItems.reduce((total, item) => total + item.quantity, 0),
      storageError,
      addToCart,
      setCartQuantity,
      removeFromCart,
      toggleWishlist,
    }),
    [
      addToCart,
      removeFromCart,
      setCartQuantity,
      storageError,
      stored,
      toggleWishlist,
    ],
  );

  return (
    <StorefrontContext.Provider value={value}>
      {storageError && (
        <p className="storefront-storage-alert" role="status">
          {storageError}
        </p>
      )}
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront(): StorefrontContextValue {
  const context = useContext(StorefrontContext);

  if (!context) {
    throw new Error("useStorefront must be used within StorefrontProvider.");
  }

  return context;
}
