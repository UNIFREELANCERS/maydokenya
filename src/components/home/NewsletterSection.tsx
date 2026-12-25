"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Enter a valid email address.");
      return;
    }
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      setMessage("We could not save your subscription. Please try again.");
      return;
    }
    setMessage("Thank you. Your subscription is saved.");
    setEmail("");
  };

  return (
    <section className="newsletter-section" aria-labelledby="newsletter-heading">
      <div className="container newsletter-inner">
        <div><p>Stay connected</p><h2 id="newsletter-heading">New arrivals, useful ideas and exclusive updates.</h2></div>
        <form onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor="newsletter-email">Email address</label>
          <input id="newsletter-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email address" />
          <button type="submit">Subscribe</button>
          {message && <span className="newsletter-message" role="status">{message}</span>}
        </form>
      </div>
    </section>
  );
}
