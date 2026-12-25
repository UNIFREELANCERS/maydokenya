"use client";

import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { useStorefront } from "@/components/storefront/StorefrontProvider";
import { useEffect, useState } from "react";
import type { CatalogueProduct } from "@/server/catalog/catalog-service";

export function WishlistContent() {
  const { wishlistProductIds } = useStorefront();
  const [databaseProducts, setDatabaseProducts] = useState<CatalogueProduct[]>([]);

  useEffect(() => {
    const ids = wishlistProductIds
      .map((id) => String(id))
      .filter((id) => !/^\d+$/.test(id));
    if (ids.length === 0) {
      return;
    }
    fetch(`/api/catalog/cart?ids=${encodeURIComponent(ids.join(","))}`)
      .then((response) => response.json())
      .then((result: { items?: Array<{
        variantId: string;
        productId: string;
        name: string;
        image: string | null;
        price: string;
        stock: number;
        sku: string;
        stockConfirmed: boolean;
      }> }) => {
        setDatabaseProducts((result.items ?? []).map((item) => ({
          id: item.productId,
          variantId: item.variantId,
          slug: item.sku,
          name: item.name,
          description: null,
          brand: null,
          categories: ["Electronics"],
          price: item.price,
          compareAtPrice: null,
          image: item.image,
          stock: item.stock,
          stockConfirmed: item.stockConfirmed,
          sku: item.sku,
        })));
      })
      .catch(() => setDatabaseProducts([]));
  }, [wishlistProductIds]);

  const savedProducts = databaseProducts;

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
