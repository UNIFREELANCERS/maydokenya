"use client";

import Image from "next/image";
import Link from "next/link";
import { products } from "@/data/products";
import { getProductImage } from "@/data/product-images";
import { useStorefront } from "@/components/storefront/StorefrontProvider";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

export function CartContent() {
  const { cartItems, setCartQuantity, removeFromCart } = useStorefront();
  const subtotal = cartItems.reduce((total, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  if (cartItems.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-mark" aria-hidden="true">M</span>
        <h2>Your cart is waiting for something good.</h2>
        <p>Explore the collection and add a product when you find the right one.</p>
        <Link className="button button-primary" href="/shop">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items">
        {cartItems.map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId);

          if (!product) {
            return (
              <article className="cart-item" key={item.productId}>
                <div className="cart-item-copy">
                  <h2>Product no longer available</h2>
                  <p>This saved item is no longer in the catalogue.</p>
                </div>
                <button className="text-button" type="button" onClick={() => removeFromCart(item.productId)}>
                  Remove
                </button>
              </article>
            );
          }

          return (
            <article className="cart-item" key={product.id}>
              <div className="cart-item-image">
                <Image src={getProductImage(product)} alt={product.name} fill sizes="100px" />
              </div>
              <div className="cart-item-copy">
                <p>{product.category}</p>
                <h2>{product.name}</h2>
                <strong>{formatPrice(product.price)}</strong>
                <button className="text-button" type="button" onClick={() => removeFromCart(product.id)}>
                  Remove
                </button>
              </div>
              <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                <button
                  type="button"
                  aria-label={`Decrease ${product.name} quantity`}
                  onClick={() => setCartQuantity(product.id, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`Increase ${product.name} quantity`}
                  disabled={item.quantity >= 99}
                  onClick={() => setCartQuantity(product.id, item.quantity + 1)}
                >
                  +
                </button>
              </div>
              <strong className="cart-item-total">{formatPrice(product.price * item.quantity)}</strong>
            </article>
          );
        })}
      </div>
      <aside className="cart-summary">
        <h2>Order summary</h2>
        <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        <p>Delivery, taxes and payment are confirmed when checkout is available.</p>
        <button className="button button-primary" type="button" disabled>
          Checkout is not available yet
        </button>
        <Link href="/shop">Continue shopping</Link>
      </aside>
    </div>
  );
}
