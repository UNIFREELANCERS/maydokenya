"use client";

import { useState, type FormEvent } from "react";

export type AdminProductOption = {
  id: string;
  name: string;
  description: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  brandName: string;
  categoryName: string;
  sku: string;
  price: number;
  onHandQuantity: number;
  reorderLevel: number;
  imageUrl: string;
};

export function AdminSectionForms({
  section,
  products = [],
}: {
  section: string;
  products?: AdminProductOption[];
}) {
  const emptyProduct: AdminProductOption = {
    id: "",
    name: "",
    description: "",
    status: "DRAFT",
    brandName: "",
    categoryName: "",
    sku: "",
    price: 0,
    onHandQuantity: 0,
    reorderLevel: 5,
    imageUrl: "",
  };
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [product, setProduct] = useState<AdminProductOption>(emptyProduct);

  function selectProduct(id: string) {
    setSelectedProductId(id);
    setProduct(id ? products.find((item) => item.id === id) ?? emptyProduct : emptyProduct);
  }

  async function submitSection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    if (section === "products") {
      let imageUrl = String(form.get("imageUrl") ?? "").trim();
      const file = form.get("imageFile");

      if (file instanceof File && file.size > 0) {
        const uploadForm = new FormData();
        uploadForm.set("file", file);
        const uploadResponse = await fetch("/api/admin/products/upload", {
          method: "POST",
          body: uploadForm,
        });
        const uploadResult = await uploadResponse.json() as {
          secureUrl?: string;
          error?: string;
        };
        if (!uploadResponse.ok) {
          setMessage(uploadResult.error ?? "The image could not be uploaded.");
          setSubmitting(false);
          return;
        }
        imageUrl = uploadResult.secureUrl ?? "";
      }

      const body = {
        name: String(form.get("name") ?? "").trim(),
        description: String(form.get("description") ?? "").trim(),
        status: String(form.get("status") ?? "DRAFT"),
        brandName: String(form.get("brandName") ?? "").trim(),
        categoryName: String(form.get("categoryName") ?? "").trim(),
        sku: String(form.get("sku") ?? "").trim(),
        price: String(form.get("price") ?? ""),
        onHandQuantity: String(form.get("onHandQuantity") ?? "0"),
        reorderLevel: String(form.get("reorderLevel") ?? "5"),
        ...(imageUrl ? { imageUrl } : {}),
      };
      const endpoint = selectedProductId
        ? `/api/admin/products/${selectedProductId}`
        : "/api/admin/products";
      const response = await fetch(endpoint, {
        method: selectedProductId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json() as { error?: string };
      setMessage(response.ok
        ? selectedProductId ? "Product updated." : "Product created."
        : result.error ?? "Could not save.");
      setSubmitting(false);
      return;
    }

    const endpoint =
      section === "expenses"
        ? "/api/admin/expenses"
        : section === "inventory"
          ? `/api/admin/inventory/${String(form.get("balanceId") ?? "")}`
          : section === "staff"
            ? "/api/admin/staff"
            : section === "settings"
              ? "/api/admin/settings"
              : section === "campaigns"
                ? "/api/admin/campaigns"
                : section === "returns"
                  ? "/api/admin/returns"
              : "";

    const body =
      section === "expenses"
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
            : section === "campaigns"
              ? {
                  name: String(form.get("name") ?? ""),
                  channel: String(form.get("channel") ?? "IN_APP"),
                  audience: String(form.get("audience") ?? ""),
                  subject: String(form.get("subject") ?? ""),
                  content: String(form.get("content") ?? ""),
                  status: String(form.get("status") ?? "DRAFT"),
                }
              : section === "returns"
                ? {
                    orderId: String(form.get("orderId") ?? ""),
                    reason: String(form.get("reason") ?? ""),
                    items: [{
                      orderItemId: String(form.get("orderItemId") ?? ""),
                      quantity: Number(form.get("quantity") ?? 1),
                    }],
                  }
            : {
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
                whatsappNumber: String(form.get("whatsappNumber") ?? ""),
                whatsappDefaultGreeting: String(form.get("whatsappDefaultGreeting") ?? ""),
                whatsappProductMessage: String(form.get("whatsappProductMessage") ?? ""),
                whatsappOrderMessage: String(form.get("whatsappOrderMessage") ?? ""),
                whatsappSupportMessage: String(form.get("whatsappSupportMessage") ?? ""),
                whatsappFloatingEnabled: form.get("whatsappFloatingEnabled") === "on",
              };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Saved successfully." : result.error ?? "Could not save.");
    setSubmitting(false);
  }

  async function archiveSelectedProduct() {
    if (!selectedProductId) return;
    setSubmitting(true);
    setMessage("");
    const response = await fetch(`/api/admin/products/${selectedProductId}`, {
      method: "DELETE",
    });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Product archived." : result.error ?? "Could not archive product.");
    setSubmitting(false);
  }

  if (section === "expenses") {
    return (
      <form className="admin-operation-form" onSubmit={submitSection}>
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
      <form className="admin-operation-form admin-product-form" onSubmit={submitSection}>
        <label className="admin-form-wide">Select product
          <select value={selectedProductId} onChange={(event) => selectProduct(event.target.value)}>
            <option value="">Create new product</option>
            {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Product name<input value={product.name} onChange={(event) => setProduct({ ...product, name: event.target.value })} name="name" required /></label>
        <label>Description<textarea value={product.description} onChange={(event) => setProduct({ ...product, description: event.target.value })} name="description" rows={3} /></label>
        <label>Brand<input value={product.brandName} onChange={(event) => setProduct({ ...product, brandName: event.target.value })} name="brandName" /></label>
        <label>Category<input value={product.categoryName} onChange={(event) => setProduct({ ...product, categoryName: event.target.value })} name="categoryName" /></label>
        <label>SKU<input value={product.sku} onChange={(event) => setProduct({ ...product, sku: event.target.value })} name="sku" required /></label>
        <label>Price (KES)<input value={product.price} onChange={(event) => setProduct({ ...product, price: Number(event.target.value) })} name="price" type="number" min="0.01" step="0.01" required /></label>
        <label>On-hand stock<input value={product.onHandQuantity} onChange={(event) => setProduct({ ...product, onHandQuantity: Number(event.target.value) })} name="onHandQuantity" type="number" min="0" /></label>
        <label>Reorder level<input value={product.reorderLevel} onChange={(event) => setProduct({ ...product, reorderLevel: Number(event.target.value) })} name="reorderLevel" type="number" min="0" /></label>
        <label>Status
          <select value={product.status} onChange={(event) => setProduct({ ...product, status: event.target.value as AdminProductOption["status"] })} name="status">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
        <label>Product image URL<input value={product.imageUrl} onChange={(event) => setProduct({ ...product, imageUrl: event.target.value })} name="imageUrl" type="url" placeholder="https://…" /></label>
        <label>Or upload image<input name="imageFile" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : selectedProductId ? "Save product changes" : "Create product"}</button>
        {selectedProductId ? (
          <button type="button" className="admin-danger-button" onClick={archiveSelectedProduct} disabled={submitting}>Archive product</button>
        ) : null}
      </form>
    );
  }

  if (section === "inventory") {
    return (
      <form className="admin-operation-form" onSubmit={submitSection}>
        <label>Inventory balance ID<input name="balanceId" required /></label>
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
      <form className="admin-operation-form" onSubmit={submitSection}>
        <label>Existing account email<input name="email" type="email" required /></label>
        <label>Staff number<input name="staffNumber" required /></label>
        <label>Display name<input name="name" /></label>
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
      <form className="admin-operation-form" onSubmit={submitSection}>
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
        <label>WhatsApp number<input name="whatsappNumber" defaultValue="254717582998" /></label>
        <label>Default WhatsApp greeting<input name="whatsappDefaultGreeting" defaultValue="Hello MAYDO, I would like assistance with your products." /></label>
        <label>Product enquiry prefix<input name="whatsappProductMessage" defaultValue="Hello MAYDO, I am interested in:" /></label>
        <label>Order enquiry prefix<input name="whatsappOrderMessage" defaultValue="Hello MAYDO, I need help with an order:" /></label>
        <label>Support enquiry prefix<input name="whatsappSupportMessage" defaultValue="Hello MAYDO, I need customer support." /></label>
        <label className="customer-checkbox"><input name="whatsappFloatingEnabled" type="checkbox" defaultChecked /> Show floating WhatsApp button</label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Save store settings"}</button>
      </form>
    );
  }

  if (section === "campaigns") {
    return (
      <form className="admin-operation-form" onSubmit={submitSection}>
        <label>Campaign name<input name="name" required /></label>
        <label>Channel
          <select name="channel" defaultValue="IN_APP">
            <option value="IN_APP">In-app</option>
            <option value="EMAIL">Email</option>
            <option value="WHATSAPP">WhatsApp</option>
          </select>
        </label>
        <label>Status
          <select name="status" defaultValue="DRAFT">
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="ENDED">Ended</option>
          </select>
        </label>
        <label>Audience<input name="audience" placeholder="All customers" /></label>
        <label>Subject<input name="subject" /></label>
        <label>Content<textarea name="content" rows={4} required /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Create campaign"}</button>
      </form>
    );
  }

  if (section === "returns") {
    return (
      <form className="admin-operation-form" onSubmit={submitSection}>
        <label>Order ID<input name="orderId" required /></label>
        <label>Order item ID<input name="orderItemId" required /></label>
        <label>Quantity<input name="quantity" type="number" min="1" defaultValue="1" required /></label>
        <label>Reason<textarea name="reason" rows={4} required /></label>
        {message ? <p role="status" className="admin-operation-message">{message}</p> : null}
        <button type="submit" disabled={submitting}>{submitting ? "Saving…" : "Create return request"}</button>
      </form>
    );
  }

  return null;
}
