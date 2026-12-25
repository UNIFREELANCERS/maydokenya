"use client";

import { useState, type FormEvent } from "react";

export function AdminSectionForms({ section }: { section: string }) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const endpoint = section === "expenses" ? "/api/admin/expenses" : "/api/admin/products";
    const body = section === "expenses"
      ? {
          categoryName: String(form.get("categoryName") ?? ""),
          description: String(form.get("description") ?? ""),
          amount: String(form.get("amount") ?? ""),
          vendor: String(form.get("vendor") ?? ""),
          reference: String(form.get("reference") ?? ""),
        }
      : {
          name: String(form.get("name") ?? ""),
          description: String(form.get("description") ?? ""),
          status: String(form.get("status") ?? "DRAFT"),
          brandName: String(form.get("brandName") ?? ""),
          categoryName: String(form.get("categoryName") ?? ""),
          sku: String(form.get("sku") ?? ""),
          price: String(form.get("price") ?? ""),
          onHandQuantity: String(form.get("onHandQuantity") ?? "0"),
          reorderLevel: String(form.get("reorderLevel") ?? "5"),
        };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Saved successfully." : result.error ?? "Could not save.");
    if (response.ok) event.currentTarget.reset();
    setSubmitting(false);
  }

  if (section === "expenses") {
    return (
      <form className="admin-operation-form" onSubmit={submit}>
        <label>Category<input name="categoryName" required /></label>
        <label>Description<input name="description" required /></label>
        <label>Amount (KES)<input name="amount" type="number" min="0.01" step="0.01" required /></label>
        <label>Vendor<input name="vendor" /></label>
        <label>Reference<input name="reference" /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Record expense"}</button>
      </form>
    );
  }

  if (section === "products") {
    return (
      <form className="admin-operation-form" onSubmit={submit}>
        <label>Product name<input name="name" required /></label>
        <label>Description<input name="description" /></label>
        <label>Brand<input name="brandName" /></label>
        <label>Category<input name="categoryName" /></label>
        <label>SKU<input name="sku" required /></label>
        <label>Price (KES)<input name="price" type="number" min="0.01" step="0.01" required /></label>
        <label>On-hand stock<input name="onHandQuantity" type="number" min="0" defaultValue="0" /></label>
        <label>Reorder level<input name="reorderLevel" type="number" min="0" defaultValue="5" /></label>
        <label>Status<select name="status"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Create product"}</button>
      </form>
    );
  }

  return null;
}
