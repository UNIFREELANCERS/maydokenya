"use client";

import type { Product } from "@/data/products";
import { HeartIcon } from "@/components/ui/Icons";
import Image from "next/image";
import { useState } from "react";

const productImages: Record<Product["type"], string> = {
  Headphones: "/gadgets/jblhearphones.svg",
  Speaker: "/gadgets/projectors.svg",
  Watch: "/gadgets/clockwatch.svg",
  Phone: "/gadgets/iphone18promax.svg",
  Earbuds: "/gadgets/oraimoearpods.svg",
  Adapter: "/gadgets/Bluetooth1.svg",
};

export function ProductCard({ product }: { product: Product }) {
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  return (
    <article className="product-card">
      <div className={`product-stage product-${product.type.toLowerCase()}`}>
        {product.badge && <span className={`product-badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
        <button type="button" className={`wishlist-button${wishlisted ? " active" : ""}`} aria-label={`${wishlisted ? "Remove" : "Add"} ${product.name} ${wishlisted ? "from" : "to"} wishlist`} aria-pressed={wishlisted} onClick={() => setWishlisted((value) => !value)}>
          <HeartIcon />
        </button>
        <div className="product-art" role="img" aria-label={product.name}>
          <Image src={productImages[product.type]} alt="" fill sizes="(max-width: 560px) 120px, 180px" />
        </div>
      </div>
      <div className="product-info">
        <p>{product.category}</p>
        <h2>{product.name}</h2>
        <div className="product-price-row">
          <strong>${product.price.toFixed(2)}</strong>
          {product.originalPrice && <del>${product.originalPrice.toFixed(2)}</del>}
        </div>
        <button type="button" className="add-to-cart" aria-label={`Add ${product.name} to cart`} onClick={() => { setAdded(true); window.setTimeout(() => setAdded(false), 1400); }}>
          {added ? "Added" : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
