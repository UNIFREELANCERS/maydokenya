"use client";

import { useState, type FormEvent } from "react";

type Props = {
  orderId: string;
  orderReference: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: "MPESA" | "CARD" | "BANK_TRANSFER" | "COD";
  currentStatus: string;
};

export function AdminOrderActions({
  orderId,
  orderReference,
  customerName,
  customerPhone,
  paymentMethod,
  currentStatus,
}: Props) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const status = String(form.get("status") ?? currentStatus);
    const confirmingDelivery = status === "DELIVERED" && currentStatus !== "DELIVERED";
    const deliveryPerson = String(form.get("deliveryPerson") ?? "").trim();
    const proofNote = String(form.get("proofNote") ?? "").trim();
    const proofUrl = String(form.get("proofUrl") ?? "").trim();
    if (confirmingDelivery && !deliveryPerson) {
      setMessage("Enter the delivery person's name before confirming delivery.");
      return;
    }
    if (confirmingDelivery && !proofNote && !proofUrl) {
      setMessage("Add a delivery proof note or URL before confirming delivery.");
      return;
    }
    if (
      status === "CANCELLED" &&
      status !== currentStatus &&
      !window.confirm("Are you sure you want to cancel this order?")
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const codAmount = String(form.get("codAmount") ?? "").trim();
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          note: String(form.get("note") ?? ""),
          trackingNumber: String(form.get("trackingNumber") ?? ""),
          deliveryPerson,
          proofNote,
          proofUrl,
          codCollected: form.get("codCollected") === "on",
          ...(codAmount ? { codAmount } : {}),
        }),
      });
      const result = await response.json() as { error?: string };
      setMessage(response.ok ? "Order updated." : result.error ?? "Could not update order.");
    } catch {
      setMessage("Unable to reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const editableStatuses = [
    "PENDING",
    "PENDING_PAYMENT",
    "AWAITING_PAYMENT",
    "PAYMENT_VERIFICATION",
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "READY_FOR_DISPATCH",
    "DISPATCHED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED_DELIVERY",
    "PARTIALLY_FULFILLED",
    "FULFILLED",
    "CANCELLED",
  ];
  const statusOptions = editableStatuses.includes(currentStatus)
    ? editableStatuses
    : [...editableStatuses, currentStatus];

  return (
    <section className="admin-orders-panel">
      <div className="admin-panel-heading">
        <div><p>Actions</p><h2>Update order</h2></div>
      </div>
      <form className="admin-operation-form admin-order-actions" onSubmit={submit}>
        <label>Order status
          <select name="status" defaultValue={currentStatus}>
            {statusOptions.map((status) => (
              <option value={status} key={status}>
                {status.replaceAll("_", " ").toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label>Tracking number<input name="trackingNumber" /></label>
        <label>Internal / customer note<textarea name="note" rows={3} /></label>
        <label>Delivery person<input name="deliveryPerson" /></label>
        <label>Proof of delivery URL<input name="proofUrl" type="url" /></label>
        <label>Proof / delivery note<textarea name="proofNote" rows={3} /></label>
        {paymentMethod === "COD" ? (
          <>
            <label>COD amount<input name="codAmount" type="number" min="0.01" step="0.01" /></label>
            <label className="customer-checkbox"><input name="codCollected" type="checkbox" /> Cash collected</label>
          </>
        ) : null}
        <a
          className="admin-whatsapp-action"
          href={`https://wa.me/${customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hello ${customerName}, this is MAYDO regarding order ${orderReference}.`)}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp customer
        </a>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Updating…" : "Save update"}</button>
      </form>
    </section>
  );
}
