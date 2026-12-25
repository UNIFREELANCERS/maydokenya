"use client";

import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MailIcon, PhoneIcon } from "@/components/ui/Icons";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSent(false);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        category: "General",
        subject: "Website contact enquiry",
        message: String(form.get("message") ?? ""),
      }),
    });
    const result = await response.json() as { success?: boolean; reference?: string; error?: string };
    if (!response.ok) {
      setError(result.error ?? "We could not submit your message.");
      return;
    }
    setReference(result.reference ?? "");
    setSent(true);
    event.currentTarget.reset();
  };

  return (
    <>
      <SiteHeader />
      <main className="contact-page">
        <section className="contact-hero">
          <div className="container contact-inner">
            <div><p>MAYDO Support</p><h1>How can we help?</h1><span>Questions about products, orders or everyday technology are welcome.</span></div>
            <div className="contact-options">
              <a href="mailto:support@maydo.example"><MailIcon /><span><small>Email</small><strong>support@maydo.example</strong></span></a>
              <a href="tel:+00000000000"><PhoneIcon /><span><small>Phone</small><strong>+00 000 000 000</strong></span></a>
            </div>
          </div>
        </section>
        <section className="contact-form-section"><div className="container contact-form-grid">
          <div><p>Send a message</p><h2>Tell us what you need.</h2></div>
          <form onSubmit={submit}>
            <label>Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Phone (optional)<input name="phone" /></label>
            <label>Message<textarea name="message" rows={5} required /></label>
            <button type="submit">Send message</button>
            {sent && <p className="contact-success" role="status">Message received. Reference: {reference}</p>}
            {error && <p className="contact-success" role="alert">{error}</p>}
          </form>
        </div></section>
      </main>
    </>
  );
}
