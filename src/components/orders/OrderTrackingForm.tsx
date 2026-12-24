"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";

const trackingResponseSchema = z.object({
  order: z.object({
    number: z.string(),
    status: z.string(),
    placedAt: z.string().datetime(),
    total: z.string(),
    currency: z.string(),
    delivery: z.object({
      status: z.string(),
      trackingNumber: z.string().nullable(),
    }).nullable(),
  }),
});

type TrackedOrder = {
  number: string;
  status: string;
  placedAt: string;
  total: string;
  currency: string;
  delivery: {
    status: string;
    trackingNumber: string | null;
  } | null;
};

export function OrderTrackingForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setOrder(null);

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/orders/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: String(formData.get("orderNumber") ?? ""),
        }),
      });
      const responseBody: unknown = await response.json();

      if (!response.ok) {
        const errorResult = z.object({ error: z.string() }).safeParse(responseBody);
        setError(errorResult.success ? errorResult.data.error : "We could not find that order.");
        return;
      }

      const parsed = trackingResponseSchema.safeParse(responseBody);
      if (!parsed.success) {
        setError("Order tracking returned an invalid response. Please try again.");
        return;
      }

      setOrder(parsed.data.order);
    } catch {
      setError("Order tracking is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="tracking-form" onSubmit={submit}>
        <label>
          <span>Order number</span>
          <input name="orderNumber" required maxLength={50} autoComplete="off" />
        </label>
        {error && <p className="form-feedback error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? "Checking order..." : "Track order"}
        </button>
      </form>
      {order && (
        <section className="tracking-result" aria-live="polite">
          <div>
            <p className="eyebrow">Order {order.number}</p>
            <h2>{order.status.replace(/_/g, " ")}</h2>
            <p>Placed {new Date(order.placedAt).toLocaleDateString("en-KE", { dateStyle: "long" })}</p>
          </div>
          <div className="tracking-result-details">
            <p><span>Total</span><strong>{order.currency} {Number(order.total).toFixed(2)}</strong></p>
            {order.delivery ? (
              <>
                <p><span>Delivery</span><strong>{order.delivery.status.replace(/_/g, " ")}</strong></p>
                {order.delivery.trackingNumber && (
                  <p><span>Tracking number</span><strong>{order.delivery.trackingNumber}</strong></p>
                )}
              </>
            ) : (
              <p>Your order is being prepared for delivery.</p>
            )}
          </div>
        </section>
      )}
    </>
  );
}
