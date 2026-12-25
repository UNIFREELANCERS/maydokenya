"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

type Address = {
  id: string;
  label: string | null;
  recipient: string;
  phone: string;
  county: string;
  subcounty: string | null;
  addressLine1: string;
  addressLine2: string | null;
  postalCode: string | null;
  isDefault: boolean;
};

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/account/addresses");
    if (response.ok) {
      const result = await response.json() as { addresses: Address[] };
      setAddresses(result.addresses);
    }
  }

  useEffect(() => {
    fetch("/api/account/addresses")
      .then((response) => response.ok ? response.json() : null)
      .then((result: { addresses: Address[] } | null) => {
        if (result) setAddresses(result.addresses);
      })
      .catch(() => setAddresses([]));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: String(form.get("label") ?? ""),
        recipient: String(form.get("recipient") ?? ""),
        phone: String(form.get("phone") ?? ""),
        county: String(form.get("county") ?? ""),
        subcounty: String(form.get("subcounty") ?? ""),
        addressLine1: String(form.get("addressLine1") ?? ""),
        addressLine2: String(form.get("addressLine2") ?? ""),
        postalCode: String(form.get("postalCode") ?? ""),
        isDefault: form.get("isDefault") === "on",
      }),
    });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Address saved." : result.error ?? "Address could not be saved.");
    if (response.ok) {
      event.currentTarget.reset();
      await load();
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="customer-simple-page">
        <Link href="/account/dashboard" className="customer-back-link">← Account dashboard</Link>
        <h1>Saved addresses</h1>
        {addresses.length === 0 ? <p className="customer-empty">No saved addresses yet.</p> : (
          <div className="customer-address-list">
            {addresses.map((address) => (
              <article key={address.id}>
                <strong>{address.label || "Delivery address"}{address.isDefault ? " — Default" : ""}</strong>
                <p>{address.recipient} · {address.phone}</p>
                <p>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ""}</p>
                <p>{address.subcounty ? `${address.subcounty}, ` : ""}{address.county}</p>
              </article>
            ))}
          </div>
        )}
        <form className="customer-profile-form" onSubmit={submit}>
          <label>Address label<input name="label" placeholder="Home or work" /></label>
          <label>Recipient<input name="recipient" required /></label>
          <label>Phone<input name="phone" required /></label>
          <label>County<input name="county" required /></label>
          <label>Subcounty<input name="subcounty" /></label>
          <label>Address line 1<input name="addressLine1" required /></label>
          <label>Address line 2<input name="addressLine2" /></label>
          <label>Postal code<input name="postalCode" /></label>
          <label className="customer-checkbox"><input name="isDefault" type="checkbox" /> Set as default</label>
          {message ? <p className="form-feedback success" role="status">{message}</p> : null}
          <button className="button button-primary" type="submit">Save address</button>
        </form>
      </main>
    </>
  );
}
