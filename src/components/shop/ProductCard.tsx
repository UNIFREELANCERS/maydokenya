"use client";

import type { Product } from "@/data/products";
import type { CatalogueProduct } from "@/server/catalog/catalog-service";
import { HeartIcon } from "@/components/ui/Icons";
import { getProductImage } from "@/data/product-images";
import { useStorefront } from "@/components/storefront/StorefrontProvider";
import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ProductCardProps = {
  product: Product | CatalogueProduct;
};

export function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlistProductIds } = useStorefront();
  const catalogueProduct = "slug" in product;
  const savedId = catalogueProduct ? product.variantId : product.id;
  const wishlisted = wishlistProductIds.includes(savedId);
  const name = product.name;
  const category = catalogueProduct ? product.categories[0] ?? "Electronics" : product.category;
  const price = catalogueProduct ? Number(product.price) : product.price;
  const originalPrice = catalogueProduct
    ? product.compareAtPrice ? Number(product.compareAtPrice) : undefined
    : product.originalPrice;
  const badge = catalogueProduct
    ? !product.stockConfirmed
      ? "Available"
      : product.stock <= 5
        ? `Low stock · ${product.stock}`
        : `In stock · ${product.stock}`
    : product.badge;
  const image = catalogueProduct ? product.image : getProductImage(product as Product);

  const whatsappMessage = () => {
    const quantity = 1;
    const message =
      `Hello MAYDO, I am interested in:\n` +
      `Product: ${name}\n` +
      `Quantity: ${quantity}\n` +
      `Price: KSh ${price.toLocaleString("en-KE")}\n` +
      `Please confirm availability and delivery.`;
    window.open(
      `https://wa.me/254717582998?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <article className="product-card">
      <div className={`product-stage product-${catalogueProduct ? "catalogue" : product.type.toLowerCase()}`}>
        {badge && <span className={`product-badge badge-${String(badge).toLowerCase()}`}>{badge}</span>}
        <button type="button" className={`wishlist-button${wishlisted ? " active" : ""}`} aria-label={`${wishlisted ? "Remove" : "Add"} ${name} ${wishlisted ? "from" : "to"} wishlist`} aria-pressed={wishlisted} onClick={() => toggleWishlist(catalogueProduct ? product.variantId : product.id)}>
          <HeartIcon />
        </button>
        <div className="product-art" role="img" aria-label={name}>
          {image ? (
            catalogueProduct ? (
              <Image src={image} alt={name} fill unoptimized sizes="(max-width: 560px) 120px, 180px" />
            ) : (
              <Image src={image} alt={name} fill sizes="(max-width: 560px) 120px, 180px" />
            )
          ) : null}
        </div>
      </div>
      <div className="product-info">
        <p>{category}</p>
        <h2>{catalogueProduct ? <Link href={`/product/${product.slug}`}>{name}</Link> : name}</h2>
        <div className="product-price-row">
          <strong>KSh {price.toLocaleString("en-KE", { maximumFractionDigits: 2 })}</strong>
          {originalPrice && <del>KSh {originalPrice.toLocaleString("en-KE", { maximumFractionDigits: 2 })}</del>}
        </div>
        <button type="button" className="add-to-cart" aria-label={`Add ${name} to cart`} onClick={() => { addToCart(catalogueProduct ? product.variantId : product.id); setAdded(true); window.setTimeout(() => setAdded(false), 1400); }}>
          {added ? "Added" : "Add to Cart"}
        </button>
        {catalogueProduct ? (
          <button
            type="button"
            className="pay-online-button"
            onClick={() => {
              addToCart(product.variantId);
              router.push(`/checkout?variant=${encodeURIComponent(product.variantId)}`);
            }}
          >
            Pay online with Paystack
          </button>
        ) : null}
        {catalogueProduct ? (
          <button type="button" className="whatsapp-product-button" onClick={whatsappMessage}>
            Order on WhatsApp
          </button>
        ) : null}
      </div>
    </article>
  );
}
