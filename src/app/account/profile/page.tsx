"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { authClient } from "@/server/auth/client";

export default function CustomerProfilePage() {
  const [session, setSession] = useState<{ user?: { name?: string; email?: string; phoneNumber?: string } } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    authClient.getSession().then((result) => setSession(result.data as typeof session)).catch(() => setSession(null));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        phoneNumber: String(form.get("phoneNumber") ?? "") || null,
      }),
    });
    const result = await response.json() as { error?: string };
    setMessage(response.ok ? "Profile updated." : result.error ?? "Profile could not be updated.");
  }

  if (!session) {
    return (
      <>
        <SiteHeader />
        <main className="customer-simple-page"><p>Sign in to manage your profile.</p><Link href="/account">Go to account</Link></main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="customer-simple-page">
        <Link href="/account/dashboard" className="customer-back-link">← Account dashboard</Link>
        <h1>My profile</h1>
        <form className="customer-profile-form" onSubmit={submit}>
          <label>Full name<input name="name" defaultValue={session.user?.name ?? ""} required /></label>
          <label>Email address<input value={session.user?.email ?? ""} readOnly /></label>
          <label>Phone number<input name="phoneNumber" defaultValue={session.user?.phoneNumber ?? ""} /></label>
          {message ? <p className="form-feedback success" role="status">{message}</p> : null}
          <button className="button button-primary" type="submit">Save profile</button>
        </form>
      </main>
    </>
  );
}
