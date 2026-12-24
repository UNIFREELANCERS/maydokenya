"use client";

import type { Product } from "@/data/products";
import { HeartIcon } from "@/components/ui/Icons";
import { getProductImage } from "@/data/product-images";
import { useStorefront } from "@/components/storefront/StorefrontProvider";
import Image from "next/image";
import { useState } from "react";

export function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const { addToCart, toggleWishlist, wishlistProductIds } = useStorefront();
  const wishlisted = wishlistProductIds.includes(product.id);

  return (
    <article className="product-card">
      <div className={`product-stage product-${product.type.toLowerCase()}`}>
        {product.badge && <span className={`product-badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
        <button type="button" className={`wishlist-button${wishlisted ? " active" : ""}`} aria-label={`${wishlisted ? "Remove" : "Add"} ${product.name} ${wishlisted ? "from" : "to"} wishlist`} aria-pressed={wishlisted} onClick={() => toggleWishlist(product.id)}>
          <HeartIcon />
        </button>
        <div className="product-art" role="img" aria-label={product.name}>
          <Image src={getProductImage(product)} alt="" fill sizes="(max-width: 560px) 120px, 180px" />
        </div>
      </div>
      <div className="product-info">
        <p>{product.category}</p>
        <h2>{product.name}</h2>
        <div className="product-price-row">
          <strong>${product.price.toFixed(2)}</strong>
          {product.originalPrice && <del>${product.originalPrice.toFixed(2)}</del>}
        </div>
        <button type="button" className="add-to-cart" aria-label={`Add ${product.name} to cart`} onClick={() => { addToCart(product.id); setAdded(true); window.setTimeout(() => setAdded(false), 1400); }}>
          {added ? "Added" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
