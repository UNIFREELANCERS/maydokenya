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
    const productId = String(form.get("productId") ?? "");
    const endpoint =
      section === "expenses"
        ? "/api/admin/expenses"
        : section === "inventory"
          ? `/api/admin/inventory/${String(form.get("balanceId") ?? "")}`
          : section === "staff"
            ? "/api/admin/staff"
            : section === "settings"
              ? "/api/admin/settings"
            : productId
              ? `/api/admin/products/${productId}`
              : "/api/admin/products";
    const body = section === "expenses"
      ? {
          categoryName: String(form.get("categoryName") ?? ""),
          description: String(form.get("description") ?? ""),
          amount: String(form.get("amount") ?? ""),
          vendor: String(form.get("vendor") ?? ""),
          reference: String(form.get("reference") ?? ""),
        }
      : section === "inventory"
        ? {
            onHandQuantity: String(form.get("onHandQuantity") ?? ""),
            reorderLevel: String(form.get("reorderLevel") ?? ""),
            reason: String(form.get("reason") ?? ""),
          }
        : section === "staff"
          ? {
              email: String(form.get("email") ?? ""),
              staffNumber: String(form.get("staffNumber") ?? ""),
              name: String(form.get("name") ?? ""),
              jobTitle: String(form.get("jobTitle") ?? ""),
              department: String(form.get("department") ?? ""),
              roleCode: String(form.get("roleCode") ?? "CUSTOMER_SUPPORT"),
              active: form.get("active") === "on",
            }
        : section === "settings"
          ? {
              name: String(form.get("name") ?? ""),
              address: String(form.get("address") ?? ""),
              mondaySaturdayHours: String(form.get("mondaySaturdayHours") ?? ""),
              sundayHours: String(form.get("sundayHours") ?? ""),
              mapsUrl: String(form.get("mapsUrl") ?? ""),
              instagramUrl: String(form.get("instagramUrl") ?? ""),
              facebookUrl: String(form.get("facebookUrl") ?? ""),
              mpesaPaybill: String(form.get("mpesaPaybill") ?? ""),
              mpesaAccount: String(form.get("mpesaAccount") ?? ""),
              deliveryScope: String(form.get("deliveryScope") ?? ""),
            }
          : {
          ...(productId ? { productId } : {}),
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
      method: section === "products" && productId ? "PATCH" : "POST",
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
        <label>Product ID (leave blank to create)<input name="productId" placeholder="Existing product ID" /></label>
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

  if (section === "inventory") {
    return (
      <form className="admin-operation-form" onSubmit={submit}>
        <label>Inventory balance ID<input name="balanceId" required placeholder="Paste the balance ID" /></label>
        <label>On-hand stock<input name="onHandQuantity" type="number" min="0" required /></label>
        <label>Reorder level<input name="reorderLevel" type="number" min="0" defaultValue="5" required /></label>
        <label>Reason<input name="reason" required placeholder="Stock count, receipt, correction…" /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Set stock"}</button>
      </form>
    );
  }

  if (section === "staff") {
    return (
      <form className="admin-operation-form" onSubmit={submit}>
        <label>Existing account email<input name="email" type="email" required /></label>
        <label>Staff number<input name="staffNumber" required /></label>
        <label>Display name (fallback)<input name="name" /></label>
        <label>Job title<input name="jobTitle" /></label>
        <label>Department<input name="department" /></label>
        <label>Role
          <select name="roleCode" defaultValue="CUSTOMER_SUPPORT">
            <option value="OWNER">Super Administrator / Owner</option>
            <option value="CATALOG_MANAGER">Catalog Manager</option>
            <option value="FULFILLMENT_MANAGER">Fulfillment Manager</option>
            <option value="FINANCE_MANAGER">Finance Manager</option>
            <option value="CUSTOMER_SUPPORT">Customer Support</option>
            <option value="ANALYST">Analyst</option>
          </select>
        </label>
        <label className="customer-checkbox"><input name="active" type="checkbox" defaultChecked /> Active staff account</label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Create or update staff"}</button>
      </form>
    );
  }

  if (section === "settings") {
    return (
      <form className="admin-operation-form" onSubmit={submit}>
        <label>Business name<input name="name" defaultValue="Maydo Kenya" required /></label>
        <label>Physical address<input name="address" defaultValue="Adlife Plaza, Mezzanine Floor, Kilimani, Nairobi, Kenya" required /></label>
        <label>Monday–Saturday hours<input name="mondaySaturdayHours" defaultValue="9:30 AM to 9:00 PM" required /></label>
        <label>Sunday hours<input name="sundayHours" defaultValue="9:30 AM to 8:00 PM" required /></label>
        <label>Maps URL<input name="mapsUrl" type="url" defaultValue="https://maps.app.goo.gl/kiy5M5fPdmtqGWUs7" /></label>
        <label>Instagram URL<input name="instagramUrl" type="url" defaultValue="https://instagram.com/maydokenya" /></label>
        <label>Facebook URL<input name="facebookUrl" type="url" defaultValue="https://www.facebook.com/share" /></label>
        <label>M-Pesa Paybill<input name="mpesaPaybill" defaultValue="516600" /></label>
        <label>M-Pesa account<input name="mpesaAccount" defaultValue="958556" /></label>
        <label>Delivery scope<input name="deliveryScope" defaultValue="Countrywide across Kenya" required /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Save store settings"}</button>
      </form>
    );
  }

  return null;
}
