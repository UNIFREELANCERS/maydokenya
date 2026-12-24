"use client";

import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { useStorefront } from "@/components/storefront/StorefrontProvider";
import { products } from "@/data/products";

export function WishlistContent() {
  const { wishlistProductIds } = useStorefront();
  const savedProducts = wishlistProductIds
    .map((productId) => products.find((product) => product.id === productId))
    .filter((product) => product !== undefined);

  if (savedProducts.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-mark" aria-hidden="true">M</span>
        <h2>Your wishlist is empty.</h2>
        <p>Save products you like and they will be collected here.</p>
        <Link className="button button-primary" href="/shop">Explore products</Link>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {savedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
