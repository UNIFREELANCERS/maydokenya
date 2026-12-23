"use client";

import { FormEvent, useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MailIcon, PhoneIcon } from "@/components/ui/Icons";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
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
            <label>Message<textarea name="message" rows={5} required /></label>
            <button type="submit">Send message</button>
            {sent && <p className="contact-success" role="status">Thank you. Your message is ready for the MAYDO support team.</p>}
          </form>
        </div></section>
      </main>
    </>
  );
}
