"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { useStorefront } from "@/components/storefront/StorefrontProvider";

type CartVariant = {
  variantId: string;
  name: string;
  image: string | null;
  price: string;
  stock: number;
  sku: string;
  stockConfirmed: boolean;
};

function CheckoutContent() {
  const { cartItems } = useStorefront();
  const searchParams = useSearchParams();
  const directVariantId = searchParams.get("variant") ?? "";
  const [items, setItems] = useState<CartVariant[]>([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef("");

  useEffect(() => {
    if (!idempotencyKey.current) {
      idempotencyKey.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `maydo-${Date.now()}`;
    }
    const ids = cartItems
      .map((item) => String(item.productId))
      .filter((id) => /^[a-zA-Z0-9]+/.test(id));
    if (directVariantId && !ids.includes(directVariantId)) {
      ids.push(directVariantId);
    }
    if (ids.length === 0) {
      return;
    }
    fetch(`/api/catalog/cart?ids=${encodeURIComponent(ids.join(","))}`)
      .then((response) => response.json())
      .then((result: { items?: CartVariant[] }) => setItems(result.items ?? []))
      .catch(() => setItems([]));
  }, [cartItems, directVariantId]);

  const lines = useMemo(
    () => items.map((item) => {
      const saved = cartItems.find((cartItem) => String(cartItem.productId) === item.variantId);
      const quantity = saved?.quantity ?? (directVariantId === item.variantId ? 1 : 0);
      return { item, quantity };
    }).filter((line) => line.quantity > 0),
    [cartItems, items, directVariantId],
  );

  const subtotal = lines.reduce((total, line) => total + Number(line.item.price) * line.quantity, 0);
  const stockError = lines.find((line) =>
    line.item.stockConfirmed &&
    (line.item.stock <= 0 || line.quantity > line.item.stock),
  );

  function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Idempotency-Key": idempotencyKey.current,
      },
      body: JSON.stringify({
        items: lines.map((line) => ({ variantId: line.item.variantId, quantity: line.quantity })),
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        county: String(form.get("county") ?? ""),
        addressLine1: String(form.get("addressLine1") ?? ""),
        addressLine2: String(form.get("addressLine2") ?? ""),
        deliveryInstructions: String(form.get("deliveryInstructions") ?? ""),
        paymentMethod: String(form.get("paymentMethod") ?? "COD"),
      }),
    })
      .then(async (response) => ({ response, body: await response.json() as { error?: string; orderNumber?: string } }))
      .then(({ response, body }) => {
        if (!response.ok) {
          setMessage(body.error ?? "Checkout could not be completed.");
          return;
        }
        const paymentBody = body as { authorizationUrl?: string; orderNumber?: string };
        if (paymentBody.authorizationUrl) {
          window.location.assign(paymentBody.authorizationUrl);
          return;
        }
        setMessage(`Order ${body.orderNumber} was created.`);
      })
      .catch(() => setMessage("Checkout is temporarily unavailable."))
      .finally(() => setSubmitting(false));
  }

  return (
    <>
      <SiteHeader />
      <main className="storefront-page">
        <div className="container checkout-grid">
          <section>
            <p className="eyebrow">Secure checkout</p>
            <h1>Delivery and payment</h1>
            {lines.length === 0 ? (
              <p className="customer-empty">Your cart is empty or products have not been confirmed in the database.</p>
            ) : (
              <form className="checkout-form" onSubmit={submitCheckout}>
                <label>Full name<input name="name" required /></label>
                <label>Email address<input name="email" type="email" required /></label>
                <label>Phone number<input name="phone" required /></label>
                <label>County<input name="county" required /></label>
                <label>Address line 1<input name="addressLine1" required /></label>
                <label>Address line 2<input name="addressLine2" /></label>
                <label className="checkout-full">Delivery instructions<textarea name="deliveryInstructions" rows={3} /></label>
                <label className="checkout-full">Payment method
                  <select name="paymentMethod" required>
                    <option value="COD">Cash on delivery</option>
                    <option value="MPESA">M-Pesa</option>
                    <option value="BANK_TRANSFER">Bank transfer</option>
                    <option value="CARD">Card</option>
                  </select>
                </label>
                {(message || stockError) && (
                  <p className="form-feedback error checkout-full" role="status">
                    {stockError
                      ? `${stockError.item.name} cannot be ordered at this quantity. Available stock: ${stockError.item.stock}.`
                      : message}
                  </p>
                )}
                <button className="button button-primary checkout-full" type="submit" disabled={submitting || lines.length === 0 || Boolean(stockError)}>
                  {submitting ? "Creating order…" : "Place order"}
                </button>
              </form>
            )}
          </section>
          <aside className="checkout-summary">
            <h2>Order summary</h2>
            {lines.map((line) => (
              <div key={line.item.variantId}>
                <span>{line.item.name} × {line.quantity}{line.item.stockConfirmed && line.item.stock <= 0 ? " — out of stock" : line.item.stockConfirmed && line.quantity > line.item.stock ? ` — only ${line.item.stock} available` : " — available for ordering"}</span>
                <strong>KES {(Number(line.item.price) * line.quantity).toLocaleString("en-KE")}</strong>
              </div>
            ))}
            <div className="checkout-total"><span>Total</span><strong>KES {subtotal.toLocaleString("en-KE")}</strong></div>
            <p>Delivery and taxes are confirmed before payment activation.</p>
            <Link href="/cart">Edit cart</Link>
          </aside>
        </div>
      </main>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="storefront-page"><div className="container">Loading checkout…</div></main>}>
      <CheckoutContent />
    </Suspense>
  );
}
