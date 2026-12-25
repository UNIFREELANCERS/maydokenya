"use client";

import { useState } from "react";
import { useStorefront } from "@/components/storefront/StorefrontProvider";

export function AddProductToCartButton({
  variantId,
  name,
}: {
  variantId: string;
  name: string;
}) {
  const { addToCart } = useStorefront();
  const [added, setAdded] = useState(false);

  return (
    <button
      type="button"
      className="button button-primary"
      onClick={() => {
        addToCart(variantId);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1400);
      }}
      aria-label={`Add ${name} to cart`}
    >
      {added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
