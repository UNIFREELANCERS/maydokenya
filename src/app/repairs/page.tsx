"use client";

import { useState, type FormEvent } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function RepairsPage() {
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/repairs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        deviceType: String(form.get("deviceType") ?? ""),
        brand: String(form.get("brand") ?? ""),
        model: String(form.get("model") ?? ""),
        issue: String(form.get("issue") ?? ""),
      }),
    });
    const result = await response.json() as { success?: boolean; reference?: string; error?: string };
    if (!response.ok) {
      setMessage(result.error ?? "We could not submit the repair enquiry.");
      return;
    }
    setMessage(`Repair enquiry received. Reference: ${result.reference}`);
    event.currentTarget.reset();
  }

  return (
    <>
      <SiteHeader />
      <main className="repair-page">
        <section className="repair-hero">
          <div className="container">
            <p>Maydo Kenya repairs</p>
            <h1>Tell us what needs attention.</h1>
            <span>Submit a device repair enquiry for owner review. Diagnostic availability, turnaround and costs are confirmed before work begins.</span>
          </div>
        </section>
        <section className="repair-form-section">
          <div className="container">
            <form onSubmit={submit}>
              <label>Full name<input name="name" required /></label>
              <label>Email address<input name="email" type="email" /></label>
              <label>Phone number<input name="phone" required /></label>
              <label>Device type<input name="deviceType" placeholder="Phone, tablet, laptop…" required /></label>
              <label>Brand<input name="brand" /></label>
              <label>Model<input name="model" /></label>
              <label className="repair-full">Describe the issue<textarea name="issue" rows={6} required /></label>
              {message ? <p className="repair-message repair-full" role="status">{message}</p> : null}
              <button className="button button-primary repair-full" type="submit">Submit repair enquiry</button>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
